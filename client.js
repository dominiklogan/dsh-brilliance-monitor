/**
 * Browser/Renderer half of dsh-brilliance-monitor.
 * Classic script loaded by DeepSeek Harness __ModuleLoader__ (no ESM import/export).
 */
window.__ModuleLoader__.load({
  id: 'dsh-brilliance-monitor',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef } = React;

    const ROUTE_PATH = '/plugins/dsh-brilliance-monitor/telemetry';
    const STORAGE_POS = 'dsh-bm-pos-v1';
    const STORAGE_PORT = 'dsh-bm-port-v1';
    const STORAGE_INTERVAL = 'dsh-bm-interval-v1';
    const STYLE_ID = 'dsh-bm-styles-v1';

    function injectStyles() {
      if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
      const style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = `
        .dshbm-pill {
          position: fixed;
          z-index: 9500;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border-radius: 999px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
          font-size: 12px;
          line-height: 1.2;
          cursor: grab;
          user-select: none;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.16);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(128, 128, 128, 0.25);
          background: rgba(255, 255, 255, 0.92);
          color: #1f2937;
          transition: box-shadow 0.15s ease, transform 0.1s ease;
        }
        .dshbm-dark .dshbm-pill {
          background: rgba(24, 26, 32, 0.92);
          color: #e5e7eb;
          border-color: rgba(255, 255, 255, 0.14);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
        }
        .dshbm-pill:hover {
          box-shadow: 0 6px 22px rgba(16, 185, 129, 0.24);
        }
        .dshbm-pill:active {
          cursor: grabbing;
        }
        .dshbm-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .dshbm-dot-gen {
          background: #10b981;
          box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
          animation: dshbm-pulse 1.3s infinite;
        }
        .dshbm-dot-ready {
          background: #0d9488;
        }
        .dshbm-dot-off {
          background: #9ca3af;
        }
        @keyframes dshbm-pulse {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.65); }
          70% { box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }
        .dshbm-sep {
          opacity: 0.3;
        }
        .dshbm-mono {
          font-variant-numeric: tabular-nums;
          font-weight: 600;
        }
        .dshbm-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9600;
          background: rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
        }
        .dshbm-modal {
          width: min(1060px, 96vw);
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 14px;
          padding: 18px 20px 20px;
          background: #f5f7f9;
          color: #111827;
          border: 1px solid #e5e7eb;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.25);
        }
        .dshbm-dark .dshbm-modal {
          background: #14171d;
          color: #f3f4f6;
          border-color: #272c36;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
        }
        .dshbm-header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 10px;
        }
        .dshbm-title-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .dshbm-title {
          font-size: 16px;
          font-weight: 700;
        }
        .dshbm-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 600;
          background: rgba(16, 185, 129, 0.12);
          color: #059669;
        }
        .dshbm-dark .dshbm-badge {
          color: #34d399;
          background: rgba(16, 185, 129, 0.16);
        }
        .dshbm-badge-off {
          background: rgba(107, 114, 128, 0.15);
          color: #6b7280;
        }
        .dshbm-sub {
          font-size: 12px;
          color: #6b7280;
        }
        .dshbm-dark .dshbm-sub {
          color: #9ca3af;
        }
        .dshbm-controls {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
        }
        .dshbm-input {
          width: 64px;
          padding: 4px 8px;
          border-radius: 6px;
          border: 1px solid #d1d5db;
          background: #fff;
          color: #111827;
          font-size: 12px;
        }
        .dshbm-dark .dshbm-input {
          background: #1f242d;
          border-color: #374151;
          color: #f3f4f6;
        }
        .dshbm-btn {
          padding: 4px 9px;
          border-radius: 6px;
          border: 1px solid #d1d5db;
          background: #fff;
          color: #374151;
          cursor: pointer;
          font-size: 12px;
        }
        .dshbm-dark .dshbm-btn {
          background: #1f242d;
          border-color: #374151;
          color: #d1d5db;
        }
        .dshbm-btn.active {
          border-color: #0d9488;
          color: #0d9488;
          font-weight: 600;
        }
        .dshbm-dark .dshbm-btn.active {
          color: #2dd4bf;
          border-color: #2dd4bf;
        }
        .dshbm-close {
          padding: 4px 10px;
          border-radius: 6px;
          border: none;
          background: rgba(107, 114, 128, 0.14);
          color: inherit;
          cursor: pointer;
          font-size: 14px;
          font-weight: 700;
        }
        .dshbm-progress {
          height: 3px;
          border-radius: 2px;
          background: rgba(13, 148, 136, 0.14);
          overflow: hidden;
          margin-bottom: 14px;
        }
        .dshbm-progress-bar {
          height: 100%;
          width: 45%;
          background: #0d9488;
          border-radius: 2px;
        }
        .dshbm-progress-bar.anim {
          width: 35%;
          animation: dshbm-slide 1.2s ease-in-out infinite;
        }
        @keyframes dshbm-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
        .dshbm-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 14px;
        }
        @media (max-width: 860px) {
          .dshbm-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        .dshbm-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 12px 14px 10px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          min-height: 122px;
        }
        .dshbm-dark .dshbm-card {
          background: #1b1f27;
          border-color: #292f3b;
        }
        .dshbm-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 6px;
        }
        .dshbm-dark .dshbm-card-top {
          color: #9ca3af;
        }
        .dshbm-tag {
          font-size: 11px;
          opacity: 0.75;
        }
        .dshbm-val-row {
          display: flex;
          align-items: baseline;
          gap: 12px;
          flex-wrap: wrap;
        }
        .dshbm-big {
          font-size: 24px;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          line-height: 1.1;
        }
        .dshbm-unit {
          font-size: 12px;
          font-weight: 500;
          margin-left: 2px;
          opacity: 0.75;
        }
        .dshbm-meta {
          font-size: 11.5px;
          color: #6b7280;
          margin-top: 4px;
          margin-bottom: 6px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .dshbm-dark .dshbm-meta {
          color: #9ca3af;
        }
        .dshbm-bottom {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 12px;
        }
        @media (max-width: 780px) {
          .dshbm-bottom { grid-template-columns: 1fr; }
        }
        .dshbm-donut-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 10px 0;
        }
        .dshbm-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
          font-variant-numeric: tabular-nums;
        }
        .dshbm-table th {
          text-align: left;
          font-weight: 500;
          color: #6b7280;
          padding: 6px 8px;
          border-bottom: 1px solid #e5e7eb;
        }
        .dshbm-dark .dshbm-table th {
          color: #9ca3af;
          border-bottom-color: #292f3b;
        }
        .dshbm-table td {
          padding: 6px 8px;
          border-bottom: 1px solid rgba(128, 128, 128, 0.12);
        }
        .dshbm-offline-box {
          padding: 28px 18px;
          text-align: center;
          border-radius: 10px;
          background: #fff;
          border: 1px dashed #d1d5db;
        }
        .dshbm-dark .dshbm-offline-box {
          background: #1b1f27;
          border-color: #374151;
        }
      `;
      document.head.appendChild(style);
    }

    function detectDarkTheme() {
      try {
        const html = document.documentElement;
        if (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark') return true;
        if (document.body && document.body.classList.contains('dark')) return true;
        const bg = window.getComputedStyle(document.body).backgroundColor;
        const m = bg && bg.match(/\d+/g);
        if (m && m.length >= 3) {
          const lum = (0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2])) / 255;
          return lum < 0.45;
        }
      } catch {
        // ignore
      }
      return false;
    }

    function fmtGiB(bytes) {
      return (Number(bytes || 0) / 1073741824).toFixed(1);
    }

    function fmtTokens(n) {
      const v = Number(n || 0);
      if (v >= 100000) return Math.round(v / 1000) + 'k';
      if (v >= 1000) return (v / 1000).toFixed(1) + 'k';
      return String(v);
    }

    function fmtInt(n) {
      return Number(n || 0).toLocaleString('en-US');
    }

    function fmtTime(ms) {
      if (!ms) return '-';
      const d = new Date(ms);
      const pad = (x) => String(x).padStart(2, '0');
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function fmtUptime(s) {
      const sec = Math.max(0, Math.floor(Number(s || 0)));
      const hVal = Math.floor(sec / 3600);
      const mVal = Math.floor((sec % 3600) / 60);
      const sVal = sec % 60;
      if (hVal > 0) return `${hVal}小时${mVal}分`;
      if (mVal > 0) return `${mVal}分${sVal}秒`;
      return `${sVal}秒`;
    }

    function Sparkline(props) {
      const data = Array.isArray(props.data) ? props.data : [];
      const color = props.color || '#0d9488';
      const w = 200;
      const ht = 32;
      if (data.length < 2) {
        return h('svg', { width: '100%', height: ht, viewBox: `0 0 ${w} ${ht}`, preserveAspectRatio: 'none' },
          h('line', { x1: 0, y1: ht - 4, x2: w, y2: ht - 4, stroke: color, strokeOpacity: 0.25, strokeWidth: 1.5 }),
        );
      }
      let min = props.min !== undefined ? props.min : Math.min(...data);
      let max = props.max !== undefined ? props.max : Math.max(...data);
      if (max <= min) {
        min = Math.max(0, min - 1);
        max = min + 2;
      }
      const pts = data.map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = ht - 3 - ((Number(v) - min) / (max - min)) * (ht - 7);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const linePath = 'M' + pts.join(' L');
      const areaPath = `${linePath} L${w},${ht} L0,${ht} Z`;
      return h('svg', { width: '100%', height: ht, viewBox: `0 0 ${w} ${ht}`, preserveAspectRatio: 'none' },
        h('path', { d: areaPath, fill: color, fillOpacity: 0.14 }),
        h('path', { d: linePath, fill: 'none', stroke: color, strokeWidth: 1.8, strokeLinejoin: 'round' }),
      );
    }

    function DonutChart(props) {
      const pct = Math.max(0, Math.min(100, Number(props.pct || 0)));
      const size = 120;
      const stroke = 11;
      const r = (size - stroke) / 2;
      const c = 2 * Math.PI * r;
      const dash = (pct / 100) * c;
      const color = pct > 85 ? '#f59e0b' : '#0d9488';
      return h('div', { className: 'dshbm-donut-wrap' },
        h('svg', { width: size, height: size, viewBox: `0 0 ${size} ${size}` },
          h('circle', { cx: size / 2, cy: size / 2, r, fill: 'none', stroke: 'rgba(128,128,128,0.18)', strokeWidth: stroke }),
          h('circle', {
            cx: size / 2,
            cy: size / 2,
            r,
            fill: 'none',
            stroke: color,
            strokeWidth: stroke,
            strokeLinecap: 'round',
            strokeDasharray: `${dash.toFixed(1)} ${c.toFixed(1)}`,
            transform: `rotate(-90 ${size / 2} ${size / 2})`,
          }),
          h('text', {
            x: '50%',
            y: '48%',
            textAnchor: 'middle',
            dominantBaseline: 'central',
            fill: 'currentColor',
            fontSize: 22,
            fontWeight: 700,
          }, `${Math.round(pct)}%`),
          h('text', {
            x: '50%',
            y: '68%',
            textAnchor: 'middle',
            dominantBaseline: 'central',
            fill: '#6b7280',
            fontSize: 11,
          }, props.sub || ''),
        ),
      );
    }

    function MetricCard(props) {
      return h('div', { className: 'dshbm-card' },
        h('div', { className: 'dshbm-card-top' },
          h('span', null, props.title),
          h('span', { className: 'dshbm-tag' }, props.tag || '实测'),
        ),
        h('div', { className: 'dshbm-val-row' }, props.values),
        h('div', { className: 'dshbm-meta', title: props.meta || '' }, props.meta || '\u00a0'),
        props.spark ? h(Sparkline, props.spark) : null,
      );
    }

    function clampPos(p, width, height) {
      const vw = (typeof window !== 'undefined' && window.innerWidth) || 1000;
      const vh = (typeof window !== 'undefined' && window.innerHeight) || 700;
      const w = Math.min(width || 300, Math.max(120, vw - 16));
      const ht = height || 36;
      const maxRight = Math.max(8, vw - w - 8);
      const maxBottom = Math.max(8, vh - ht - 44);
      return {
        right: Math.max(8, Math.min(maxRight, Number(p && p.right) || 20)),
        bottom: Math.max(8, Math.min(maxBottom, Number(p && p.bottom) || 72)),
      };
    }

    function MonitorOverlay() {
      const [open, setOpen] = useState(false);
      const [dark, setDark] = useState(false);
      const [data, setData] = useState(null);
      const [port, setPort] = useState(() => {
        try { return localStorage.getItem(STORAGE_PORT) || '8000'; } catch { return '8000'; }
      });
      const [portDraft, setPortDraft] = useState(port);
      const [intervalMs, setIntervalMs] = useState(() => {
        try { return Number(localStorage.getItem(STORAGE_INTERVAL)) || 1500; } catch { return 1500; }
      });
      const [pos, setPos] = useState(() => {
        try {
          const raw = localStorage.getItem(STORAGE_POS);
          if (raw) {
            const p = JSON.parse(raw);
            if (typeof p.right === 'number' && typeof p.bottom === 'number') return clampPos(p);
          }
        } catch {
          // ignore
        }
        return clampPos({ right: 20, bottom: 72 });
      });
      const pillRef = useRef(null);
      const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, origRight: 20, origBottom: 72 });

      useEffect(() => {
        injectStyles();
        setDark(detectDarkTheme());
        const obs = new MutationObserver(() => setDark(detectDarkTheme()));
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
        return () => obs.disconnect();
      }, []);

      useEffect(() => {
        const onKey = (e) => {
          if (e.key === 'Escape' && open) {
            setOpen(false);
          } else if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'm' || e.key === 'M')) {
            e.preventDefault();
            setOpen((v) => !v);
            setPos((cur) => {
              const rect = pillRef.current && pillRef.current.getBoundingClientRect();
              return clampPos(cur, rect ? rect.width : undefined, rect ? rect.height : undefined);
            });
          }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [open]);

      useEffect(() => {
        const clampToViewport = () => {
          const rect = pillRef.current && pillRef.current.getBoundingClientRect();
          setPos((cur) => {
            const next = clampPos(cur, rect ? rect.width : undefined, rect ? rect.height : undefined);
            if (next.right === cur.right && next.bottom === cur.bottom) return cur;
            return next;
          });
        };
        clampToViewport();
        window.addEventListener('resize', clampToViewport);
        return () => window.removeEventListener('resize', clampToViewport);
      }, [Boolean(data && data.online)]);

      useEffect(() => {
        let cancelled = false;
        let timerId = null;

        async function poll() {
          try {
            const url = `${ROUTE_PATH}?host=127.0.0.1&port=${encodeURIComponent(port)}`;
            const res = await fetch(url, { cache: 'no-store', credentials: 'same-origin' });
            if (res.ok) {
              const json = await res.json();
              if (!cancelled) setData(json);
            }
          } catch {
            // ignore transient poll error
          }
          if (!cancelled) {
            const delay = open ? Math.min(intervalMs, 2000) : Math.max(intervalMs, 2000);
            timerId = setTimeout(poll, delay);
          }
        }

        poll();
        return () => {
          cancelled = true;
          if (timerId) clearTimeout(timerId);
        };
      }, [port, intervalMs, open]);

      useEffect(() => {
        const onMove = (e) => {
          const st = dragRef.current;
          if (!st.active) return;
          const dx = e.clientX - st.startX;
          const dy = e.clientY - st.startY;
          if (Math.abs(dx) > 4 || Math.abs(dy) > 4) st.moved = true;
          const rect = pillRef.current && pillRef.current.getBoundingClientRect();
          const next = clampPos(
            { right: st.origRight - dx, bottom: st.origBottom - dy },
            rect ? rect.width : undefined,
            rect ? rect.height : undefined,
          );
          setPos(next);
        };
        const onUp = () => {
          const st = dragRef.current;
          if (!st.active) return;
          st.active = false;
          if (st.moved) {
            setPos((cur) => {
              try { localStorage.setItem(STORAGE_POS, JSON.stringify(cur)); } catch { /* ignore */ }
              return cur;
            });
          } else {
            setOpen((v) => !v);
          }
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        return () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
        };
      }, []);

      const onPillDown = (e) => {
        if (e.button !== 0) return;
        dragRef.current = {
          active: true,
          moved: false,
          startX: e.clientX,
          startY: e.clientY,
          origRight: pos.right,
          origBottom: pos.bottom,
        };
      };

      const applyPort = () => {
        const p = Number(portDraft);
        if (Number.isInteger(p) && p >= 1024 && p <= 65535) {
          const str = String(p);
          setPort(str);
          try { localStorage.setItem(STORAGE_PORT, str); } catch { /* ignore */ }
        }
      };

      const changeInterval = (ms) => {
        setIntervalMs(ms);
        try { localStorage.setItem(STORAGE_INTERVAL, String(ms)); } catch { /* ignore */ }
      };

      const online = Boolean(data && data.online);
      const generating = online && data.model && data.model.in_flight > 0;
      const dotClass = generating ? 'dshbm-dot dshbm-dot-gen' : (online ? 'dshbm-dot dshbm-dot-ready' : 'dshbm-dot dshbm-dot-off');
      const statusText = generating ? '生成中' : (online ? '就绪' : '未连接');

      const pillBody = online
        ? [
            h('span', { key: 'dot', className: dotClass }),
            h('span', { key: 'st' }, statusText),
            h('span', { key: 's1', className: 'dshbm-sep' }, '|'),
            h('span', { key: 'spd', className: 'dshbm-mono' }, `${generating ? data.speed.live_decode_tps : data.speed.decode_tps} tok/s`),
            h('span', { key: 's2', className: 'dshbm-sep' }, '|'),
            h('span', { key: 'vram', className: 'dshbm-mono' }, `显存 ${fmtGiB(data.gpu.vram_used_bytes)}/${fmtGiB(data.gpu.vram_total_bytes)}G`),
            h('span', { key: 's3', className: 'dshbm-sep' }, '|'),
            h('span', { key: 'gpu', className: 'dshbm-mono' }, `${data.gpu.busy_pct}% · ${data.gpu.temp_c}°C · ${data.gpu.power_w}W`),
            h('span', { key: 's4', className: 'dshbm-sep' }, '|'),
            h('span', { key: 'ctx', className: 'dshbm-mono' }, `CTX ${Math.round(data.context.kv_util_pct)}%`),
          ]
        : [
            h('span', { key: 'dot', className: dotClass }),
            h('span', { key: 'st' }, `Brilliance:${port} 未启动`),
            h('span', { key: 's1', className: 'dshbm-sep' }, '|'),
            h('span', { key: 'cpu', className: 'dshbm-mono' }, `CPU ${data && data.host ? data.host.cpu_pct : 0}%`),
          ];

      const resetPos = () => {
        const rect = pillRef.current && pillRef.current.getBoundingClientRect();
        const next = clampPos({ right: 20, bottom: 72 }, rect ? rect.width : undefined, rect ? rect.height : undefined);
        setPos(next);
        try { localStorage.setItem(STORAGE_POS, JSON.stringify(next)); } catch { /* ignore */ }
      };

      const pill = h(
        'div',
        {
          ref: pillRef,
          className: 'dshbm-pill',
          style: { right: `${pos.right}px`, bottom: `${pos.bottom}px` },
          title: '拖拽移动位置；点击或按 Alt+M 打开/收起 Brilliance 实时监控面板',
          onPointerDown: onPillDown,
        },
        pillBody,
      );

      let modal = null;
      if (open) {
        modal = h(
          'div',
          {
            className: 'dshbm-backdrop',
            onClick: (e) => {
              if (e.target === e.currentTarget) setOpen(false);
            },
          },
          h(
            'div',
            { className: 'dshbm-modal' },
            h(
              'div',
              { className: 'dshbm-header' },
              h(
                'div',
                { className: 'dshbm-title-wrap' },
                h('span', { className: 'dshbm-title' }, 'Brilliance 实时监控'),
                h(
                  'span',
                  { className: online ? 'dshbm-badge' : 'dshbm-badge dshbm-badge-off' },
                  h('span', { className: dotClass }),
                  generating ? '模型状态 · 正在生成' : (online ? '模型状态 · 待机就绪' : '模型状态 · 未连接'),
                ),
                online
                  ? h(
                      'span',
                      { className: 'dshbm-sub' },
                      `${data.model.id} · Radiance v${data.model.version} · 已运行 ${fmtUptime(data.model.uptime_s)}`,
                    )
                  : null,
              ),
              h(
                'div',
                { className: 'dshbm-controls' },
                h('span', { className: 'dshbm-sub' }, '端口:'),
                h('input', {
                  className: 'dshbm-input',
                  value: portDraft,
                  onChange: (e) => setPortDraft(e.target.value),
                  onKeyDown: (e) => { if (e.key === 'Enter') applyPort(); },
                }),
                h('button', { type: 'button', className: 'dshbm-btn', onClick: applyPort }, '应用'),
                [1000, 2000, 5000].map((ms) =>
                  h(
                    'button',
                    {
                      key: ms,
                      type: 'button',
                      className: 'dshbm-btn' + (intervalMs === ms ? ' active' : ''),
                      onClick: () => changeInterval(ms),
                    },
                    `${ms / 1000}s`,
                  ),
                ),
                h('button', { type: 'button', className: 'dshbm-btn', onClick: resetPos, title: '将悬浮条重置到右下角' }, '重置位置'),
                h('button', { type: 'button', className: 'dshbm-close', onClick: () => setOpen(false), title: '关闭 (Esc)' }, '×'),
              ),
            ),
            h('div', { className: 'dshbm-progress' }, h('div', { className: 'dshbm-progress-bar' + (generating ? ' anim' : '') })),
            online
              ? h(
                  React.Fragment,
                  null,
                  h(
                    'div',
                    { className: 'dshbm-grid' },
                    h(MetricCard, {
                      title: '速度',
                      values: [
                        h('span', { key: 'd', className: 'dshbm-big' }, generating ? data.speed.live_decode_tps : data.speed.decode_tps, h('span', { className: 'dshbm-unit' }, '词元/秒')),
                        h('span', { key: 'p', className: 'dshbm-big', style: { fontSize: '19px' } }, fmtInt(data.speed.prefill_tps), h('span', { className: 'dshbm-unit' }, '预填充/秒')),
                      ],
                      meta: `DFlash2 投机接受率 ${data.speed.draft_accept_pct}% · 请求总计 ${data.model.total_requests}`,
                      spark: { data: data.speed.spark, color: '#0d9488', min: 0 },
                    }),
                    h(MetricCard, {
                      title: 'GPU 负载',
                      values: h('span', { className: 'dshbm-big' }, data.gpu.busy_pct, h('span', { className: 'dshbm-unit' }, '%')),
                      meta: `${data.gpu.name}${data.gpu.bdf ? ' (' + data.gpu.bdf + ')' : ''}`,
                      spark: { data: data.gpu.busy_spark, color: '#0d9488', min: 0, max: 100 },
                    }),
                    h(MetricCard, {
                      title: '显存与专家缓存',
                      values: h('span', { className: 'dshbm-big' }, fmtGiB(data.gpu.vram_used_bytes), h('span', { className: 'dshbm-unit' }, `/ ${fmtGiB(data.gpu.vram_total_bytes)} GB`)),
                      meta: `已缓存 ${fmtInt(data.experts.vram_units)} 显存专家 / ${fmtInt(data.experts.pinned_units)} 锁页 · 命中 ${data.experts.hit_pct}%`,
                      spark: { data: data.gpu.vram_spark_gb, color: '#0d9488', min: 0, max: Number(fmtGiB(data.gpu.vram_total_bytes)) || 16 },
                    }),
                    h(MetricCard, {
                      title: 'GPU 温度',
                      values: h('span', { className: 'dshbm-big' }, data.gpu.temp_c, h('span', { className: 'dshbm-unit' }, '°C')),
                      meta: `服务占用显存 ${fmtGiB(data.gpu.model_vram_bytes)} GB · 磁盘回落 ${data.experts.ssd_units} 个`,
                      spark: { data: data.gpu.temp_spark, color: '#d97706', min: 25, max: 95 },
                    }),
                    h(MetricCard, {
                      title: 'GPU 功率与能耗',
                      values: [
                        h('span', { key: 'w', className: 'dshbm-big' }, data.gpu.power_w, h('span', { className: 'dshbm-unit' }, 'W')),
                        h('span', { key: 'wh', className: 'dshbm-big', style: { fontSize: '18px' } }, data.gpu.energy_wh, h('span', { className: 'dshbm-unit' }, 'Wh')),
                      ],
                      meta: `启动以来累计能耗 ${data.gpu.energy_wh} Wh`,
                      spark: { data: data.gpu.power_spark, color: '#0d9488', min: 0 },
                    }),
                    h(MetricCard, {
                      title: 'CPU 负载',
                      values: h('span', { className: 'dshbm-big' }, data.host.cpu_pct, h('span', { className: 'dshbm-unit' }, '%')),
                      meta: `${data.host.cpu_model} · ${data.host.cpu_threads} 线程`,
                      spark: { data: data.host.cpu_spark, color: '#059669', min: 0, max: 100 },
                    }),
                    h(MetricCard, {
                      title: '锁页主机内存',
                      values: h('span', { className: 'dshbm-big' }, fmtGiB(data.host.pin_held_bytes), h('span', { className: 'dshbm-unit' }, `/ ${fmtGiB(data.host.pin_budget_bytes)} GB`)),
                      meta: `系统内存已用 ${fmtGiB(data.host.ram_used_bytes)} / ${fmtGiB(data.host.ram_total_bytes)} GB`,
                    }),
                    h(MetricCard, {
                      title: '前缀缓存命中',
                      values: h('span', { className: 'dshbm-big' }, data.context.prefix_hit_pct, h('span', { className: 'dshbm-unit' }, '%')),
                      meta: `已缓存 ${fmtTokens(data.context.linear_cached_tokens)} tokens · 快照 ${data.context.checkpoints_written} 槽`,
                    }),
                  ),
                  h(
                    'div',
                    { className: 'dshbm-bottom' },
                    h(
                      'div',
                      { className: 'dshbm-card' },
                      h('div', { className: 'dshbm-card-top' }, h('span', null, '上下文占用'), h('span', { className: 'dshbm-tag' }, `并发上限 ${data.model.max_num_seqs}`)),
                      h(DonutChart, {
                        pct: data.context.kv_util_pct,
                        sub: `${fmtTokens(data.context.kv_used_tokens)} / ${fmtTokens(data.context.kv_total_tokens)}`,
                      }),
                      h('div', { className: 'dshbm-meta', style: { textAlign: 'center', marginBottom: 0 } }, `运行中 ${data.model.running} · 排队中 ${data.model.waiting}`),
                    ),
                    h(
                      'div',
                      { className: 'dshbm-card' },
                      h('div', { className: 'dshbm-card-top' }, h('span', null, '最近请求'), h('span', { className: 'dshbm-tag' }, `保留最近 ${data.requests.length} 条`)),
                      data.requests.length > 0
                        ? h(
                            'table',
                            { className: 'dshbm-table' },
                            h(
                              'thead',
                              null,
                              h(
                                'tr',
                                null,
                                h('th', null, '时间'),
                                h('th', null, '状态'),
                                h('th', null, '提示词'),
                                h('th', null, '已复用'),
                                h('th', null, '输出'),
                                h('th', null, '词元/秒'),
                              ),
                            ),
                            h(
                              'tbody',
                              null,
                              data.requests.slice(0, 8).map((r) =>
                                h(
                                  'tr',
                                  { key: r.id },
                                  h('td', null, fmtTime(r.lastSeenMs)),
                                  h('td', null, r.state === 'done' ? '完成' : '生成中'),
                                  h('td', null, fmtInt(r.prompt)),
                                  h('td', null, fmtInt(r.cached)),
                                  h('td', null, fmtInt(r.output)),
                                  h('td', null, r.estTps > 0 ? r.estTps : '-'),
                                ),
                              ),
                            ),
                          )
                        : h('div', { className: 'dshbm-sub', style: { padding: '24px 0', textAlign: 'center' } }, '暂无请求记录，发送任意消息后将在此实时显示。'),
                    ),
                  ),
                )
              : h(
                  'div',
                  { className: 'dshbm-offline-box' },
                  h('div', { style: { fontSize: '15px', fontWeight: 600, marginBottom: '6px' } }, `未检测到 Brilliance 服务 (127.0.0.1:${port})`),
                  h('div', { className: 'dshbm-sub' }, '请先启动本地 Brilliance / Radiance 服务（默认端口 8000），面板会自动重连。'),
                ),
          ),
        );
      }

      return h(
        'div',
        { className: dark ? 'dshbm-dark' : '' },
        pill,
        modal,
      );
    }

    function apply(ctx) {
      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register(
          {
            name: 'shell.overlay',
            id: 'dsh-brilliance-monitor-overlay',
            order: 60,
          },
          MonitorOverlay,
        ),
      );
    }

    return {
      name: 'dsh-brilliance-monitor',
      inject: ['slots'],
      apply,
    };
  },
});
