import http from 'node:http';
import os from 'node:os';

export const name = 'dsh-brilliance-monitor';

const WEB_SERVER_KEYS = ['webServer', 'httpServer'];
const ROUTE_PATH = '/plugins/dsh-brilliance-monitor/telemetry';
const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost']);
const MAX_SPARK_POINTS = 60;
const MAX_RECENT_REQUESTS = 15;

let prevCpuTotals = readCpuTotals();
let prevCpuPct = 0;
const sparkByTarget = new Map();
const requestsByTarget = new Map();

function readCpuTotals() {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    const t = cpu.times;
    idle += t.idle;
    total += t.user + t.nice + t.sys + t.irq + t.idle;
  }
  const model = cpus[0]?.model ? cpus[0].model.trim() : 'CPU';
  return { idle, total, threads: cpus.length, model };
}

function sampleHostMetrics() {
  const now = readCpuTotals();
  const dTotal = now.total - prevCpuTotals.total;
  const dIdle = now.idle - prevCpuTotals.idle;
  if (dTotal > 0) {
    prevCpuPct = Math.max(0, Math.min(100, Math.round(((dTotal - dIdle) / dTotal) * 1000) / 10));
    prevCpuTotals = now;
  }
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  return {
    cpu_pct: prevCpuPct,
    cpu_model: now.model,
    cpu_threads: now.threads,
    ram_used_bytes: Math.max(0, totalMem - freeMem),
    ram_total_bytes: totalMem,
  };
}

function fetchLocalJson(host, port, path) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: host,
        port,
        path,
        method: 'GET',
        timeout: 1500,
        headers: { Accept: 'application/json' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }
          try {
            resolve(JSON.parse(text));
          } catch {
            reject(new Error('invalid json'));
          }
        });
      },
    );
    req.on('timeout', () => {
      req.destroy(new Error('timeout'));
    });
    req.on('error', reject);
    req.end();
  });
}

function computeEnergyWh(tArr, pArr) {
  if (!Array.isArray(tArr) || !Array.isArray(pArr) || tArr.length < 2 || pArr.length < 2) {
    return 0;
  }
  const n = Math.min(tArr.length, pArr.length);
  let ws = 0;
  for (let i = 1; i < n; i++) {
    const dt = Number(tArr[i]) - Number(tArr[i - 1]);
    const p = (Number(pArr[i]) + Number(pArr[i - 1])) * 0.5;
    if (dt > 0 && dt < 30 && Number.isFinite(p) && p >= 0) {
      ws += p * dt;
    }
  }
  return Math.round((ws / 3600) * 10) / 10;
}

function pushRolling(arr, val) {
  arr.push(val);
  if (arr.length > MAX_SPARK_POINTS) {
    arr.splice(0, arr.length - MAX_SPARK_POINTS);
  }
}

function getSparkState(targetKey) {
  let state = sparkByTarget.get(targetKey);
  if (!state) {
    state = { decode: [], cpu: [] };
    sparkByTarget.set(targetKey, state);
  }
  return state;
}

function updateRecentRequests(targetKey, startedAt, rawRequests, liveDecodeTps) {
  let store = requestsByTarget.get(targetKey);
  if (!store || store.startedAt !== startedAt) {
    store = { startedAt, map: new Map() };
    requestsByTarget.set(targetKey, store);
  }
  const nowMs = Date.now();
  const activeIds = new Set();

  if (Array.isArray(rawRequests)) {
    for (const r of rawRequests) {
      if (!r || r.id === undefined) continue;
      const id = String(r.id);
      activeIds.add(id);
      const prev = store.map.get(id);
      const output = Number(r.output || 0);
      const prompt = Number(r.prompt || 0);
      const cached = Number(r.cached || 0);
      const state = String(r.state || 'running');
      const firstSeenMs = prev ? prev.firstSeenMs : nowMs;
      const firstOutMs = prev?.firstOutMs || (output > 0 ? nowMs : null);
      let estTps = prev?.estTps || 0;
      if (output > 1 && firstOutMs && nowMs > firstOutMs) {
        estTps = Math.round(((output - 1) / ((nowMs - firstOutMs) / 1000)) * 10) / 10;
      } else if (state !== 'done' && liveDecodeTps > 0 && output > 0) {
        estTps = Math.round(liveDecodeTps * 10) / 10;
      }
      store.map.set(id, {
        id,
        firstSeenMs,
        firstOutMs,
        lastSeenMs: nowMs,
        state,
        prompt,
        cached,
        output,
        ctx: Number(r.ctx || prompt + output),
        estTps,
      });
    }
  }

  for (const [id, rec] of store.map.entries()) {
    if (!activeIds.has(id) && rec.state !== 'done') {
      rec.state = 'done';
      rec.lastSeenMs = nowMs;
    }
  }

  const sorted = Array.from(store.map.values()).sort((a, b) => Number(b.id) - Number(a.id));
  if (sorted.length > MAX_RECENT_REQUESTS) {
    for (const extra of sorted.slice(MAX_RECENT_REQUESTS)) {
      store.map.delete(extra.id);
    }
  }
  return sorted.slice(0, MAX_RECENT_REQUESTS);
}

function tailSlice(arr, count) {
  if (!Array.isArray(arr)) return [];
  return arr.length <= count ? arr.slice() : arr.slice(arr.length - count);
}

async function buildTelemetry(host, port) {
  const hostMetrics = sampleHostMetrics();
  const targetKey = `${host}:${port}`;
  const spark = getSparkState(targetKey);
  pushRolling(spark.cpu, hostMetrics.cpu_pct);

  try {
    const [stats, history] = await Promise.all([
      fetchLocalJson(host, port, '/stats'),
      fetchLocalJson(host, port, '/history').catch(() => null),
    ]);

    const liveCard = history?.live?.cards?.[0] || {};
    const statCard = stats?.cards?.[0] || {};
    const liveHost = history?.live?.host || {};
    const liveModel = history?.live?.models?.[0] || {};
    const tiers = Array.isArray(stats?.experts?.tiers) ? stats.experts.tiers : [];
    const tierMap = {};
    for (const t of tiers) {
      if (t && t.name) tierMap[t.name] = t;
    }

    const vramTotalBytes = Number(liveCard.vram_bytes || statCard.vram_total || 0);
    const vramFreeBytes = Number(liveCard.free_bytes ?? Math.max(0, vramTotalBytes - Number(statCard.vram_used || 0)));
    const vramUsedBytes = Math.max(0, vramTotalBytes - vramFreeBytes);

    const tArr = history?.t || [];
    const pArr = history?.c?.power0 || [];
    const energyWh = computeEnergyWh(tArr, pArr);

    const inFlight = Number(stats.in_flight || 0);
    const decodeTps = inFlight > 0 ? Number(stats.decode_tps || 0) : 0;
    pushRolling(spark.decode, Math.round((decodeTps || Number(stats.decode_tps || 0)) * 10) / 10);

    const freeHist = tailSlice(history?.c?.free0, MAX_SPARK_POINTS);
    const vramHistGb = freeHist.map((f) => Math.round((Math.max(0, vramTotalBytes - Number(f)) / 1073741824) * 100) / 100);
    const busyHist = tailSlice(history?.c?.busy0, MAX_SPARK_POINTS).map((b) => Math.round(Number(b) * 100));
    const tempHist = tailSlice(history?.c?.temp0, MAX_SPARK_POINTS).map((v) => Math.round(Number(v)));
    const powerHist = tailSlice(pArr, MAX_SPARK_POINTS).map((v) => Math.round(Number(v)));

    const routedTotal = Number(stats?.experts?.routed || 0);
    const routedRes = Number(stats?.experts?.routed_res || 0);
    const expertHitPct = routedTotal > 0 ? Math.round((routedRes / routedTotal) * 1000) / 10 : 0;

    const recentRequests = updateRecentRequests(
      targetKey,
      stats.started_at || 0,
      stats.requests,
      Number(stats.decode_tps || 0),
    );

    return {
      online: true,
      target: targetKey,
      timestamp: Date.now(),
      model: {
        id: String(stats.model || liveModel.id || 'unknown'),
        version: String(stats.version || ''),
        state: String(liveModel.state || 'resident'),
        uptime_s: Number(stats.uptime_s || 0),
        load_s: Number(liveModel.load_seconds || stats.startup_s || 0),
        in_flight: inFlight,
        running: Number(stats.running || 0),
        waiting: Number(stats.waiting || 0),
        max_num_seqs: Number(stats.max_num_seqs || 1),
        total_requests: Number(stats.total_requests || 0),
      },
      speed: {
        decode_tps: Math.round(Number(stats.decode_tps || 0) * 10) / 10,
        live_decode_tps: Math.round(decodeTps * 10) / 10,
        prefill_tps: Math.round(Number(stats.prefill_tps || 0)),
        draft_accept_pct: Math.round(Number(stats.draft_accept || 0) * 1000) / 10,
        spark: spark.decode.slice(),
      },
      gpu: {
        name: String(liveCard.name || statCard.name || 'GPU'),
        bdf: String(liveCard.bdf || ''),
        busy_pct: Math.round(Number(liveCard.busy || 0) * 100),
        temp_c: Math.round(Number(liveCard.temp_c || 0)),
        power_w: Math.round(Number(liveCard.power_w || 0)),
        energy_wh: energyWh,
        vram_used_bytes: vramUsedBytes,
        vram_total_bytes: vramTotalBytes,
        model_vram_bytes: Number(liveModel.vram_bytes_per_card || 0),
        busy_spark: busyHist,
        temp_spark: tempHist,
        power_spark: powerHist,
        vram_spark_gb: vramHistGb,
      },
      experts: {
        total_units: Number(stats?.experts?.n_units || 0),
        vram_units: Number(tierMap.vram?.units || 0),
        vram_bytes: Number(tierMap.vram?.bytes || 0),
        pinned_units: Number(tierMap.pinned?.units || 0),
        pinned_bytes: Number(tierMap.pinned?.bytes || 0),
        ssd_units: Number(tierMap.ssd?.units || 0),
        hit_pct: expertHitPct,
      },
      host: {
        ...hostMetrics,
        cpu_spark: spark.cpu.slice(),
        pin_held_bytes: Number(liveHost.held_bytes || liveModel.host_pinned_bytes || 0),
        pin_budget_bytes: Number(liveHost.budget_bytes || 0),
      },
      context: {
        kv_used_tokens: Number(stats.kv_tokens_used || 0),
        kv_total_tokens: Number(stats.kv_tokens_total || 0),
        kv_util_pct: Math.round(Number(stats.kv_util || 0) * 1000) / 10,
        prefix_hit_pct: Math.round(Number(stats.prefix_hit_rate || 0) * 1000) / 10,
        linear_cached_tokens: Number(stats.linear_cached_tokens || 0),
        checkpoints_written: Number(stats.checkpoints_written || 0),
      },
      requests: recentRequests,
    };
  } catch (err) {
    return {
      online: false,
      target: targetKey,
      timestamp: Date.now(),
      error: err instanceof Error ? err.message : String(err),
      host: {
        ...hostMetrics,
        cpu_spark: spark.cpu.slice(),
      },
    };
  }
}

export function apply(ctx) {
  const register = () => {
    const server = WEB_SERVER_KEYS.map((key) => ctx.get(key)).find((value) => value !== undefined);
    if (server === undefined || typeof server.register !== 'function') return;
    const connection = ctx.get('connection');

    ctx.effect(
      () =>
        server.register({
          kind: 'exact',
          path: ROUTE_PATH,
          auth: 'required',
          handler: async (req, res, peer) => {
            const reply = (status, payload) => {
              res.writeHead(status, {
                'content-type': 'application/json; charset=utf-8',
                'cache-control': 'no-store',
              });
              res.end(JSON.stringify(payload));
            };

            const principalKind = peer?.principal?.kind;
            if (principalKind !== undefined && principalKind !== 'owner') {
              reply(403, { error: 'owner access required' });
              return;
            }
            if (connection !== undefined && typeof connection.requestRejection === 'function') {
              const rejection = connection.requestRejection(req);
              if (rejection !== undefined) {
                reply(rejection, { error: 'forbidden' });
                return;
              }
            }
            if (req.method !== 'GET') {
              res.writeHead(405, { allow: 'GET', 'cache-control': 'no-store' });
              res.end();
              return;
            }

            let host = '127.0.0.1';
            let port = 8000;
            try {
              const parsed = new URL(req.url || ROUTE_PATH, 'http://127.0.0.1');
              const qHost = (parsed.searchParams.get('host') || '127.0.0.1').trim();
              const qPort = Number(parsed.searchParams.get('port') || 8000);
              if (ALLOWED_HOSTS.has(qHost)) host = qHost;
              if (Number.isInteger(qPort) && qPort >= 1024 && qPort <= 65535) port = qPort;
            } catch {
              // keep defaults
            }

            const telemetry = await buildTelemetry(host, port);
            reply(200, telemetry);
          },
        }),
      'dsh-brilliance-monitor: telemetry route',
    );
  };

  register();
  ctx.on('internal/service', (serviceName) => {
    if (WEB_SERVER_KEYS.includes(serviceName)) register();
  });
}
