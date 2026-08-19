# Norma Harness

[English](README.md) | 中文

Norma Harness 是 DeepSeek Harness 的 macOS 开发版应用。它会在动态分配的 `127.0.0.1` 端口上启动仓库中已构建的 `apps/cli/lib/bin.js web` 入口，并在隔离的 Electron 窗口中加载现有 Harness Web 客户端。preload 会标识受信任的 Desktop 宿主，让页面标题和侧栏使用 Norma Harness 品牌。它与 CLI 和 TUI 共享 `~/.dsh` 中的会话、设置、凭据、provider 和 agent preset。

`dev` 命令默认关闭 DevTools。需要独立 DevTools 窗口时，运行 `pnpm --filter @deepseek-ai/dsh-desktop dev:tools`。

使用仓库固定的包管理器安装 workspace，构建仓库 Web 和 CLI 产物，然后启动应用：

```sh
corepack pnpm install
corepack pnpm build
corepack pnpm --filter @deepseek-ai/dsh-desktop dev
```

Desktop 进程默认将 `DSH_PERMISSION_MODE` 设置为 `danger-full-access`；显式设置的环境变量会覆盖默认值。该模式允许工具修改本机用户可访问的任意路径。sidecar 仅监听 loopback，Renderer 禁用 Node 集成，原生操作只能通过 preload 白名单访问。

通过 `DSH_NODE` 选择 Node 可执行文件，或通过 `DSH_CLI` 选择另一个已构建的 CLI 入口。应用不接受远程 Web URL。
