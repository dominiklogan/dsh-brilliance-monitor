# dsh-brilliance-monitor

[English →](README.md)

一个轻量、零第三方依赖的 **DeepSeek Harness (DSH)** 插件：把 **Brilliance / Radiance** 的本地大模型推理与 GPU 实时监控直接嵌进 DeepSeek Harness 界面里，聊天时无需再频繁切换浏览器网页。

## 功能特性

- **可拖拽实时悬浮条**：默认停靠在界面右下角，支持鼠标任意拖动并自动记住位置。实时显示当前状态（`生成中` / `就绪` / `未连接`）、解码速度（`tok/s`）、显存占用、GPU 负载 / 温度 / 功耗及上下文占用率（`CTX %`）。
- **点击展开完整监控大屏**（按 `Esc` 或点击空白处收起）：包含 8 张带实时 SVG 折线图的监控卡片：
  - **速度**：实时/平均解码速度（`词元/秒`）、预填充速度（`预填充/秒`）、投机解码接受率（`%`）与请求总数
  - **GPU 负载**：实时负载百分比与显卡型号 / PCI 总线地址
  - **显存与专家缓存**：已用/总显存 + **已缓存专家数**（显存驻留 vs 锁页内存池）与专家命中率
  - **GPU 温度**：实时温度（`°C`）、服务显存占用及磁盘回落专家数
  - **GPU 功率与能耗**：实时功率（`W`）与启动以来的累计能耗（`Wh`）
  - **CPU 负载**：宿主机 CPU 实时占用率、型号与线程数
  - **锁页主机内存**：已锁页内存 / 锁页上限（`GB`）与系统内存占用
  - **前缀缓存命中**：KV 前缀命中率（`%`）、已缓存线性状态 Tokens 与快照槽位数
- **上下文占用圆环 & 最近请求表**：实时环形图展示 KV Cache 占比，下方实时列出最近请求的完成状态、提示词、前缀复用（Cache）、输出长度及单条生成速度。
- **自适应主题与端口**：自动跟随 DeepSeek Harness 浅色 / 深色模式，支持界面内切换监控端口（默认 `8000`）与 `1s / 2s / 5s` 刷新频率。
- **零依赖且安全**：仅使用 Node.js 内置模块与宿主 React；后端强制校验仅允许访问本机回环地址（`127.0.0.1` / `localhost`）。

## 适用环境

- **推理后端**：[Brilliance](https://github.com/adamczhang/Brilliance)（Windows）或 [Radiance](https://codeberg.org/StillDeadcode/radiance)（Linux），需开启 `/stats` 与 `/history` 接口（已在 Brilliance `v2026.12.17` / Radiance `2.10.1` 实测通过）。
- **宿主版本**：DeepSeek Harness 桌面端与 Web 端（`0.2.x` / `0.3.x`）。

## 安装方法

### 方式一：在 DeepSeek Harness 界面安装（推荐）

1. 在左侧栏打开 **「插件」→「添加插件」**。
2. 填入仓库地址（或本地克隆目录绝对路径）：
   ```text
   github:dominiklogan/dsh-brilliance-monitor
   ```
3. 点击 **「安装」→「立即启用」**。
4. 从右下角系统托盘**彻底退出** DeepSeek Harness 后重新打开即可生效。

### 方式二：命令行安装（Web / CLI Profile）

```bash
dsh plugin --profile web add github:dominiklogan/dsh-brilliance-monitor
```

## 开源协议

[MIT](LICENSE)
