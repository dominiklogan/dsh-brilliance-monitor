# dsh-brilliance-monitor

[简体中文 →](README.zh-CN.md)

A lightweight, zero-dependency **DeepSeek Harness (DSH)** plugin that embeds a real-time **Brilliance / Radiance** GPU & LLM telemetry monitor directly inside the DeepSeek Harness Desktop / Web UI — no browser tab switching needed.

## Features

- **Draggable Floating Status Pill**: Displays live status (`生成中` / `就绪` / `未连接`), decode speed (`tok/s`), VRAM usage, GPU load / temperature / power, and context utilization (`CTX %`). Drag anywhere; position is persisted automatically in `localStorage`.
- **Expandable Telemetry Dashboard**: Click the pill (press `Esc` to close) to view an 8-card real-time grid with live SVG sparklines:
  - **Speed**: Live/average decode `tok/s`, prefill `tok/s`, speculative draft acceptance rate (`%`), total requests
  - **GPU Load**: Utilization `%` and GPU model/PCI BDF
  - **VRAM & Expert Cache**: VRAM used/total + **cached experts count** (VRAM vs pinned host pool) and expert hit rate
  - **GPU Temperature**: Live `°C` + model VRAM footprint & disk-tier count
  - **GPU Power & Energy**: Instant `W` + cumulative energy (`Wh`) since server startup
  - **CPU Load**: Live host CPU `%`, model & thread count
  - **Pinned Host Memory**: Pinned `GB` vs WDDM budget & system RAM usage
  - **Prefix Cache**: Prefix hit rate (`%`), cached linear tokens, checkpoint slots
- **Context Donut Ring & Recent Requests Table**: Live KV cache usage ring (`used / total`) and recent request history (`time`, `state`, `prompt`, `cached`, `output`, `tok/s`).
- **Auto Theme & Custom Port**: Automatically adapts to DeepSeek Harness Light/Dark themes and supports custom local ports (`1024–65535`, default `8000`) and `1s / 2s / 5s` refresh intervals.
- **Zero Dependencies & Loopback-Only**: Uses only Node.js built-ins (`node:http`, `node:os`) and React provided by the host; backend strictly restricts telemetry queries to `127.0.0.1` / `localhost`.

## Compatibility

- **Inference Engine**: [Brilliance](https://github.com/adamczhang/Brilliance) (Windows) / [Radiance](https://codeberg.org/StillDeadcode/radiance) (Linux) exposing `/stats` and `/history` (tested on Radiance `2.10.1` / Brilliance `v2026.12.17`).
- **Host**: DeepSeek Harness Desktop & Web (`0.2.x` / `0.3.x`).

## Installation

### From DeepSeek Harness UI (Desktop / Web)

1. Open **Plugins → Add plugin** in the DeepSeek Harness sidebar.
2. Enter:
   ```text
   github:dominiklogan/dsh-brilliance-monitor
   ```
   *(Or enter the local cloned folder path.)*
3. Click **Install**, then **Enable now**.
4. Completely quit DeepSeek Harness (including the system tray icon) and reopen it.

### From CLI (Web / CLI Profiles)

```bash
dsh plugin --profile web add github:dominiklogan/dsh-brilliance-monitor
```

## License

[MIT](LICENSE)
