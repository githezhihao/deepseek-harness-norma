# Norma Harness

English | [中文](README.zh.md)

Norma Harness is the macOS development app for DeepSeek Harness. It starts the repository's built `apps/cli/lib/bin.js web` entry on a dynamically allocated `127.0.0.1` port and loads the existing Harness Web client in an isolated Electron window. The preload identifies the trusted Desktop host so the page title and sidebar use the Norma Harness brand. It shares `~/.dsh` sessions, settings, credentials, providers, and agent presets with the CLI and TUI.

The `dev` command keeps DevTools closed. Run `pnpm --filter @deepseek-ai/dsh-desktop dev:tools` when a detached DevTools window is required.

Install the workspace with the pinned package manager, build the repository Web and CLI artifacts, then launch the app:

```sh
corepack pnpm install
corepack pnpm build
corepack pnpm --filter @deepseek-ai/dsh-desktop dev
```

The Desktop process defaults `DSH_PERMISSION_MODE` to `danger-full-access`; an explicit environment value overrides it. This mode permits tools to modify any path available to the local user. The sidecar remains loopback-only, Renderer Node integration is disabled, and native operations are available only through the preload whitelist.

Set `DSH_NODE` to select the Node executable or `DSH_CLI` to select another built CLI entry. The app does not accept a remote Web URL.
