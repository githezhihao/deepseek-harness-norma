import { app, BrowserWindow, dialog, ipcMain, nativeImage, Notification, shell, globalShortcut } from 'electron'
import type { IpcMainInvokeEvent, Event } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Sidecar } from './sidecar.ts'
import type { FilePickerOptions, NotificationInput, RuntimeInfo } from './types.ts'

const sidecar = new Sidecar()
const APP_NAME = 'Norma Harness'
const APP_ICON = join(import.meta.dirname, '..', 'assets', 'norma-harness-icon.png')
app.setName(APP_NAME)
let window: BrowserWindow | undefined

interface DesktopState {
  riskAccepted?: boolean
  bounds?: { x: number; y: number; width: number; height: number }
}

function statePath(): string { return join(app.getPath('userData'), 'desktop-state.json') }

function loadState(): DesktopState {
  try {
    if (!existsSync(statePath())) return {}
    const value: unknown = JSON.parse(readFileSync(statePath(), 'utf8'))
    if (!isRecord(value)) return {}
    const bounds = value.bounds
    return {
      ...(value.riskAccepted === true ? { riskAccepted: true } : {}),
      ...(isRecord(bounds) && typeof bounds.x === 'number' && typeof bounds.y === 'number' && typeof bounds.width === 'number' && typeof bounds.height === 'number'
        ? { bounds: { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height } }
        : {}),
    }
  } catch { return {} }
}

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null }

function saveState(state: DesktopState): void {
  mkdirSync(app.getPath('userData'), { recursive: true })
  writeFileSync(statePath(), `${JSON.stringify(state, null, 2)}\n`, { mode: 0o600 })
}

function runtimeInfo(): RuntimeInfo {
  return { platform: 'darwin', arch: process.arch === 'arm64' ? 'arm64' : 'x64', appVersion: app.getVersion(), dshVersion: 'source', dataDir: join(app.getPath('home'), '.dsh'), configSource: 'shared-dsh' }
}

async function createWindow(): Promise<void> {
  const state = loadState()
  if (state.riskAccepted !== true) {
    const answer = await dialog.showMessageBox({
      type: 'warning',
      title: '完全访问模式',
      message: 'Desktop 默认使用 danger-full-access。Agent 可以修改当前用户可访问的任意文件。',
      detail: '可以通过 DSH_PERMISSION_MODE=workspace-write 改为工作区写入模式。',
      buttons: ['继续', '退出'],
      defaultId: 1,
      cancelId: 1,
    })
    if (answer.response !== 0) { app.quit(); return }
    state.riskAccepted = true
    saveState(state)
  }
  const cliPath = join(import.meta.dirname, '..', '..', 'cli', 'lib', 'bin.js')
  const result = await sidecar.start(process.env.DSH_NODE ?? 'node', [process.env.DSH_CLI ?? cliPath])
  window = new BrowserWindow({ width: 1440, height: 900, title: APP_NAME, ...state.bounds, minWidth: 980, minHeight: 640, titleBarStyle: 'hiddenInset', webPreferences: { preload: join(import.meta.dirname, '..', 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } })
  window.on('close', () => {
    const bounds = window?.getBounds()
    saveState({ ...loadState(), ...(bounds === undefined ? {} : { bounds }) })
  })
  window.on('closed', () => { window = undefined })
  if (result.state === 'ready') {
    const url = new URL(result.url)
    url.searchParams.set('dshHost', 'norma')
    await window.loadURL(url.toString())
  }
  else {
    const message = result.state === 'failed' ? result.message : `sidecar state: ${result.state}`
    await window.loadURL(`data:text/html,<h1>${APP_NAME}</h1><pre>${encodeHtml(message)}</pre>`)
  }
  if (process.argv.includes('--open-devtools')) window.webContents.openDevTools({ mode: 'detach' })
}

ipcMain.handle('desktop:runtime-info', () => runtimeInfo())
ipcMain.handle('desktop:sidecar-status', () => sidecar.getStatus())
ipcMain.handle('desktop:choose-files', async (_event: IpcMainInvokeEvent, options: FilePickerOptions = {}) => (await dialog.showOpenDialog({ properties: [options.multiple === false ? 'openFile' : 'multiSelections'], ...(options.filters === undefined ? {} : { filters: options.filters }) })).filePaths)
ipcMain.handle('desktop:reveal-in-finder', (_event: IpcMainInvokeEvent, path: string) => { if (!path.startsWith(app.getPath('home'))) throw new Error('desktop: path must be inside the home directory'); shell.showItemInFolder(path) })
ipcMain.handle('desktop:notify', (_event: IpcMainInvokeEvent, input: NotificationInput) => { new Notification({ title: input.title, body: input.body, icon: nativeImage.createEmpty() }).show() })
ipcMain.handle('desktop:open-external', (_event: IpcMainInvokeEvent, url: string) => { const parsed = new URL(url); if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('desktop: unsupported external URL'); return shell.openExternal(url) })
ipcMain.handle('desktop:shutdown', () => sidecar.stop())

void app.whenReady().then(async () => {
  if (existsSync(APP_ICON)) app.dock?.setIcon(APP_ICON)
  globalShortcut.register('CommandOrControl+Shift+H', () => { window?.show() })
  await createWindow()
})
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) void createWindow() })
app.on('before-quit', (event: Event) => { if (sidecar.getStatus().state !== 'stopped') { event.preventDefault(); void sidecar.stop().then(() => { app.quit() }) } })
app.on('will-quit', () => { globalShortcut.unregisterAll() })

function encodeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}
