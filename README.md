# Norma Harness

English | [中文](README.zh.md)

> Norma Harness 是“小云”的专业强大模式：一个基于 DeepSeek Harness 的 macOS 桌面智能体工作台，把完整的编码 Agent、项目文件树、模型切换和本地会话放进独立 App 窗口。

Norma Harness is a macOS desktop distribution built on [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness). It starts the existing `dsh web` runtime as a loopback-only sidecar and presents the Harness Web client in an isolated Electron window. The Desktop app shares sessions, settings, credentials, providers, models, skills, MCP servers, and agent presets from `~/.dsh` with the CLI, Web UI, and TUI.

## What Norma adds

- A macOS Electron app with the Norma Harness name, icon, window state, and local sidecar lifecycle.
- A sidebar project explorer with lazy directory loading and VS Code-inspired colored file badges.
- Native file selection, Finder reveal, notifications, external links, and a restricted preload IPC bridge.
- The complete DeepSeek Harness agent, session, tool, model, skill, MCP, permission, and plugin architecture.

The Desktop app is a source development build for macOS. Public signing, notarization, automatic updates, and cross-platform packages are not included yet.

<a id="run-from-source"></a>

## Run

Install Node.js `^22.19` or `>=24`, Corepack, and the repository's pinned pnpm version:

```sh
git clone https://github.com/githezhihao/deepseek-harness-norma.git
cd deepseek-harness-norma
corepack pnpm install
corepack pnpm build
corepack pnpm --filter @deepseek-ai/dsh-desktop dev
```

Use `dev:tools` instead of `dev` when a detached DevTools window is required. The ordinary Harness Web entry remains available through `corepack pnpm dsh web`.

## Credentials and privacy

This repository contains no API keys or user configuration. Norma reads existing credentials and model providers through the DeepSeek Harness credentials service and `~/.dsh`; do not commit `.env`, credentials, session logs, or exported provider settings. The sidecar binds only to `127.0.0.1`, and the Renderer has no direct Node.js filesystem access.

The Desktop process currently defaults `DSH_PERMISSION_MODE` to `danger-full-access`. This permits tools to modify any path available to the local user. Set an explicit safer mode before launch when full local access is not required.

## Project status

Norma tracks the rapidly evolving DeepSeek Harness developer preview and may contain compatibility-breaking changes. The Norma changes live alongside the upstream source so updates can be merged while preserving the Desktop app and UI customizations.

The standalone project explorer source is also available at [githezhihao/norma-project-explorer](https://github.com/githezhihao/norma-project-explorer).

## Development

Read [SPEC.html](SPEC.html), the [Desktop app README](apps/desktop/README.md), the upstream [development guide](docs/development.md), and [architecture documentation](docs/architecture.md). Agents follow [AGENTS.md](AGENTS.md).

## Upstream and license

DeepSeek Harness is developed by [DeepSeek AI](https://deepseek.com) and powered by [Cordis](https://github.com/cordiverse/cordis). Norma Harness retains the upstream [MIT license](LICENSE); third-party dependencies and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
