# @deepseek-ai/dsh-client-ui-project-explorer

[English](README.md) | 中文

项目浏览器通过 `sidebar.workspaces.headerAction` 列表槽，在搜索旁边增加文件夹按钮，并在会话列表区域切换显示只读项目文件树。优先使用当前会话所属的 Workspace；没有当前会话时使用最近活跃的 Workspace。

目录通过 Workspace Host 能力按需加载。隐藏项和特殊文件由 Host 浏览器过滤。双击文件会调用已有的 `openPath` 能力，由操作系统或 Desktop Host 决定打开方式。

文件徽标参考常见 VS Code 图标主题分类：源码语言、配置、文档、数据、图片和未知文件使用不同的克制配色，文件名仍保持主题的普通文字颜色。

插件不会编辑文件、监听文件系统、搜索内容、预览文件，也不会把文件内容注入模型上下文。它只展示 Host 返回的路径，因此没有模型侧行为或 KV Cache 影响。

## 安全与职责

Workspace 根目录检查和路径校验仍由 Host 目录浏览器负责。插件不直接读取文件系统，也不创建第二套项目配置或权限配置。

## Model Experience

### 浏览器目录元数据

#### 模型看到的内容

无。组件只为用户展示 `listFiles` 返回的目录元数据，不修改提示词、消息、工具参数、流或 provider 请求。

#### Token 影响

不直接产生 token；目录名和路径始终是浏览器展示数据。

#### KV Cache effect

无；展开目录只会通过已有 Host 能力请求目录元数据。

## 已知限制与后续工作

- 文件树只读，不提供编辑、重命名、删除或拖拽。
- 没有文件监听、内容搜索或内联预览，刷新需要用户主动触发。
- 打开文件交给 `openPath`；Desktop Host 可能使用 macOS 默认应用打开，而不是在 Norma Harness 内打开。
