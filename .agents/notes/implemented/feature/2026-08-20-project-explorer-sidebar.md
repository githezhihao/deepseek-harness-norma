# Agent Note: Workspace project explorer sidebar

Status: implemented

English | [中文](2026-08-20-project-explorer-sidebar.zh.md)

## Problem

The sidebar exposed sessions and workspaces but gave users no persistent way to inspect the current project's directory while staying in a conversation.

## Decision

`@deepseek-ai/dsh-client-ui-project-explorer` registers a `sidebar.workspaces.headerAction` list entry beside search. Its folder control overlays the session-list area with the file tree while active. It selects the current or recent Workspace, loads directories lazily through `IWorkspaces.listFiles`, and opens files through the existing `IWorkspaces.openPath` capability. The Host directory listing keeps directories in `entries` and returns regular files in the optional `files` field. Host path validation and Workspace-root policy remain authoritative.

Norma Harness starts its local Web sidecar with `DSH_DIRECTORY_PICKER_BACKEND=browse`. macOS would otherwise select the native picker, which can choose a path but cannot serve the directory-listing capability required by the persistent tree. Other launch modes keep automatic backend selection.

The panel is read-only and hides dotfiles in its presentation. It does not read file contents, inject context, maintain project configuration, or change the model protocol. The header-action slot is declared and rendered by `ui-workspace`, allowing this feature to remain an independently replaceable client plugin.

## Alternatives considered

**Put the tree inside `ui-workspace`** — rejected because the session browser and project file navigation have different state and lifecycle concerns; a slot-owned plugin keeps the existing browser stable.

**Read files directly from the renderer** — rejected because it would bypass Host path checks and violate the renderer's filesystem boundary.

**Inject file contents into the conversation automatically** — rejected because browsing a path is a human action and must not silently change model-visible context.

## Consequences

The Web bundle gains one client plugin and the Host directory-listing response gains optional file metadata. Existing clients can omit `files`, so old fixtures remain valid. The first version has no editing, watcher, content search, or inline preview; refresh and `openPath` are the explicit actions.

The composition test verifies registration and disposal through the actual SlotRegistry. Component-level interaction coverage remains a follow-up as the desktop visual test harness is expanded.
