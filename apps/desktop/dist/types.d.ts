/** Types shared by Electron main, preload, and the renderer bridge. */
export type SidecarStatus = {
  state: 'starting'
  port: number
} | {
  state: 'ready'
  url: string
  pid: number
} | {
  state: 'failed'
  message: string
  exitCode?: number
} | {
  state: 'stopping'
} | {
  state: 'stopped'
  exitCode?: number
}
export interface RuntimeInfo {
  platform: 'darwin'
  arch: 'arm64' | 'x64'
  appVersion: string
  dshVersion: string
  dataDir: string
  configSource: 'shared-dsh'
}
export interface FilePickerOptions {
  multiple?: boolean
  filters?: Array<{
    name: string
    extensions: string[]
  }>
}
export interface NotificationInput {
  title: string
  body: string
}
//# sourceMappingURL=types.d.ts.map
