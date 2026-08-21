# Agent Note: Workspace project explorer sidebar

Status: implemented

[English](2026-08-20-project-explorer-sidebar.md) | 中文

## Problem

侧边栏已有会话和 Workspace，但用户无法在保持会话的同时持续查看当前项目目录。

## Decision

`@deepseek-ai/dsh-client-ui-project-explorer` 在搜索旁边注册 `sidebar.workspaces.headerAction` 列表项。文件夹按钮激活时会用文件树覆盖会话列表区域。它优先选择当前会话或最近活跃的 Workspace，通过 `IWorkspaces.listFiles` 懒加载目录，并通过已有的 `IWorkspaces.openPath` 打开文件。Host 目录列表继续把目录放在 `entries`，把普通文件放在可选的 `files` 字段；路径校验和 Workspace 根目录策略仍由 Host 负责。

Norma Harness 启动本地 Web sidecar 时传入 `DSH_DIRECTORY_PICKER_BACKEND=browse`。否则 macOS 会自动选择 native 选择器，它能选路径但不能提供常驻文件树需要的目录列举能力。其他启动方式仍保留自动后端选择。

面板只读，并在展示层隐藏点文件。它不读取文件内容、不注入上下文、不维护项目配置，也不改变模型协议。标题栏动作槽由 `ui-workspace` 声明和渲染，使文件树保持为可独立替换的客户端插件。

## Alternatives considered

**把目录树放进 `ui-workspace`** — 不采用，因为会话浏览和项目文件导航的状态与生命周期不同，独立槽插件可以保持现有浏览器稳定。

**让 Renderer 直接读取文件** — 不采用，因为会绕过 Host 路径校验并违反 Renderer 文件系统边界。

**自动把文件内容注入对话** — 不采用，因为浏览路径是用户行为，不应静默改变模型可见上下文。

## Consequences

Web bundle 增加一个客户端插件，Host 目录列表响应增加可选文件元数据。旧客户端可以不提供 `files`，因此旧 fixture 仍然有效。首版没有编辑、监听、内容搜索或内联预览；刷新和 `openPath` 是明确操作。

组合测试通过真实 SlotRegistry 验证注册和销毁。组件交互级覆盖将在 Desktop 视觉测试基建扩展后继续补充。
