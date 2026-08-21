/** Simplified Chinese project-explorer messages. */
export const zh = {
  title: '文件',
  empty: '选择一个项目以浏览文件',
  loading: '正在读取目录...',
  error: '无法读取目录',
  refresh: '刷新文件树',
  reveal: '在 Finder 中显示',
  collapsed: '打开文件浏览器',
} satisfies Record<string, string>

/** Message keys shared by every project-explorer locale. */
export type ProjectExplorerKey = keyof typeof zh

/** English project-explorer messages. */
export const en = {
  title: 'Files', empty: 'Select a project to browse files', loading: 'Reading directory...',
  error: 'Unable to read directory', refresh: 'Refresh file tree', reveal: 'Reveal in Finder',
  collapsed: 'Open file explorer',
} satisfies Record<ProjectExplorerKey, string>
