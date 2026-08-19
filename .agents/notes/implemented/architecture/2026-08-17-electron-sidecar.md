# Agent Note: Electron desktop sidecar

Status: implemented

English | [中文](2026-08-17-electron-sidecar.zh.md)

## Problem

The macOS Desktop entry needs a graphical shell without duplicating the Harness agent runtime or creating a second session and provider store. A browser window alone cannot own sidecar startup, native file operations, notifications, or process cleanup.

## Decision

The Desktop app runs the existing `dsh web` profile as a child process on a dynamically allocated loopback port. Electron owns startup, health probing, shutdown, window state, risk acknowledgement, and the native capability bridge; the Renderer remains unprivileged and loads the Harness Web client from the sidecar. Sessions and provider configuration stay in the shared `~/.dsh` store, so the CLI, TUI, Web, and Desktop entry points use the same data. The sidecar defaults to `danger-full-access` unless `DSH_PERMISSION_MODE` explicitly selects another mode, and the first launch displays a risk acknowledgement.

## Alternatives considered

Embedding the agent runtime in the Electron main process would couple the GUI lifecycle to Cordis and require a second boot path. Extending the stdio SDK first would add protocol work before the existing Web client can be reused. Keeping a remote or user-managed Web server would make the app dependent on external process state and weaken the local-only guarantee. The sidecar design keeps those concerns out of the Renderer and reuses the shipped Web composition.

## Consequences

The initial app is a macOS Apple Silicon development shell. It does not add a new stdio protocol, embedded terminal, cross-platform packaging, public networking, or credential logging. The Desktop TypeScript build, focused sidecar tests, and a live Electron launch exercise the entry path; the live launch starts the built CLI and confirms that its listener is bound only to `127.0.0.1`.
