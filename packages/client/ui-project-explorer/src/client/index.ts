/** Sidebar project explorer backed by the Workspace-scoped directory browser. */
import type { ClientContext } from '@deepseek-ai/dsh-client-runtime/client'
import type {} from '@deepseek-ai/dsh-client-locale/client'
import type { ProjectExplorerInjected } from './ProjectExplorer.tsx'
import { ProjectExplorer } from './ProjectExplorer.tsx'
import { en, zh, type ProjectExplorerKey } from './locales.ts'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Project file-tree copy. */
    'project-explorer': ProjectExplorerKey
  }
}

const NS = 'project-explorer'
export const inject = ['slots', 'workspaces', 'locale']

/** Register the project explorer beside Workspace search. */
export function apply(ctx: ClientContext): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-project-explorer: dictionaries')
  const injected = (): ProjectExplorerInjected => ({
    listFiles: (path, signal) => ctx.workspaces.listFiles(path, signal),
    openPath: path => ctx.workspaces.openPath(path),
  })
  ctx.slots.inject('sidebar.workspaces.headerAction', () => ctx.slots.register({
    name: 'sidebar.workspaces.headerAction',
    id: 'project-explorer',
    order: 10,
    locale: NS,
    inject: injected,
  }, ProjectExplorer))
}

export type { ProjectExplorerInjected, ProjectExplorerProps } from './ProjectExplorer.tsx'
