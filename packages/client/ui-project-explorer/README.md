# @deepseek-ai/dsh-client-ui-project-explorer

English | [中文](README.zh.md)

The project explorer adds a read-only, workspace-scoped file tree through the `sidebar.workspaces.headerAction` list slot. Its folder control sits beside search and toggles the session list area into the file tree. The current session's Workspace is preferred; when there is no current session, the most recently active Workspace is used.

Directories load lazily through the Workspace host capability. Hidden entries and special files are omitted by the host browser. Double-clicking a file delegates to the existing `openPath` capability, so the operating system or Desktop host chooses how to open it.

File badges follow familiar VS Code icon-theme categories: source languages, configuration, documents, data, images, and unknown files use distinct restrained colors while filenames retain the theme's normal text color.

The explorer does not edit files, watch the filesystem, search contents, preview files, or inject file contents into model context. It only presents paths returned by the host and therefore has no model-facing behavior or KV-cache effect.

## Security and ownership

The host directory browser remains responsible for Workspace-root checks and path validation. This package never reads the filesystem directly and never creates a second project or permission configuration.

## Model Experience

### Browser directory metadata

#### What the model sees

Nothing. The component renders directory metadata returned by `listFiles` for a human and does not modify prompts, messages, tool arguments, streams, or provider requests.

#### Token effect

Zero direct tokens; directory names and paths remain browser presentation data.

#### KV Cache effect

None; expanding a directory only requests directory metadata from the existing host capability.

## Known Limitations and Deferred Work

- Files are read-only; editing, rename, delete, and drag-and-drop are not part of this plugin.
- There is no filesystem watcher, content search, or inline preview. Refresh is explicit.
- Opening a file delegates to `openPath`; a Desktop host may open it in the default macOS application rather than inside Norma Harness.
