# Agent Note: Electron desktop sidecar

Status: implemented

[English](2026-08-17-electron-sidecar.md) | 中文

## 问题

macOS Desktop 入口需要图形壳，但不能复制 Harness Agent runtime，也不能建立第二套会话和 provider 存储。单独的浏览器窗口无法负责 sidecar 启动、原生文件操作、通知和进程清理。

## 决策

Desktop 应用会在动态分配的 loopback 端口上以子进程运行现有 `dsh web` profile。Electron 负责启动、健康探测、关闭、窗口状态、风险确认和原生能力桥接；Renderer 保持非特权状态，并从 sidecar 加载 Harness Web 客户端。会话和 provider 配置保留在共享的 `~/.dsh` 存储中，因此 CLI、TUI、Web 和 Desktop 入口使用相同数据。sidecar 默认使用 `danger-full-access`，除非 `DSH_PERMISSION_MODE` 显式选择其他模式；首次启动会显示风险确认。

## 曾考虑的替代方案

把 Agent runtime 嵌入 Electron 主进程会让 GUI 生命周期与 Cordis 耦合，并需要第二条启动路径。先扩展 stdio SDK 会在复用现有 Web 客户端前增加协议工作。保留远程或由用户管理的 Web server 会让应用依赖外部进程状态，并削弱本地-only 保证。sidecar 方案将这些问题留在 Renderer 之外，并复用已交付的 Web 组合。

## 后果

首版应用是 macOS Apple Silicon 开发壳。它不增加新的 stdio 协议、内置终端、跨平台打包、公网监听或凭据日志。Desktop TypeScript 构建、聚焦的 sidecar 测试和真实 Electron 启动覆盖该入口；真实启动会运行已构建的 CLI，并确认监听器只绑定到 `127.0.0.1`。
