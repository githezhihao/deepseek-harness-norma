import { useEffect, useMemo, useState } from 'react'
import {
  IconFolderClose16, IconFolderOpen16, IconTriangleRightFill14, Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives'
import type {
  DirectoryListing, SessionListState, WorkspaceListState,
} from '@deepseek-ai/dsh-client-runtime/client'
import type {
  PropsLocale, PropsRuntime, SnapshotSelectorHook,
} from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-workspace/client'
import { classifyFileVisual, type FileTone } from './file-visual.ts'
import css from './ProjectExplorer.module.css'

const FILE_TONE_CLASS = {
  blue: css.fileBlue,
  cyan: css.fileCyan,
  green: css.fileGreen,
  yellow: css.fileYellow,
  orange: css.fileOrange,
  red: css.fileRed,
  purple: css.filePurple,
  pink: css.filePink,
  muted: css.fileMuted,
} satisfies Readonly<Record<FileTone, string | undefined>>

export interface ProjectExplorerInjected {
  listFiles: (path: string, signal?: AbortSignal) => Promise<DirectoryListing>
  openPath: (path: string) => Promise<void>
}

export type ProjectExplorerProps = PropsRuntime<'sidebar.workspaces.headerAction'>
  & ProjectExplorerInjected & PropsLocale<'project-explorer'> & {
    useSessions: SnapshotSelectorHook<SessionListState>
    useWorkspaces: SnapshotSelectorHook<WorkspaceListState>
  }

interface LoadedNode {
  state: 'loading' | 'ready' | 'error'
  listing?: DirectoryListing
}

/** Pick the current Session Workspace, falling back to the most recently active Workspace. */
function selectedWorkspace(
  sessions: SessionListState,
  workspaces: WorkspaceListState,
) {
  const current = sessions.current
  return workspaces.items.find(item => current !== undefined && item.sessionIds.includes(current))
    ?? workspaces.items.find(item => item.workspaceId === workspaces.recentWorkspaceId)
}

export function ProjectExplorer({
  useSessions, useWorkspaces, listFiles, openPath, t,
}: ProjectExplorerProps) {
  const sessions = useSessions(state => state)
  const workspaces = useWorkspaces(state => state)
  const workspace = selectedWorkspace(sessions, workspaces)
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const [loaded, setLoaded] = useState<Readonly<Record<string, LoadedNode>>>({})
  const [open, setOpen] = useState(false)
  const root = workspace?.path

  useEffect(() => {
    setExpanded(new Set())
    setLoaded({})
    if (!open || root === undefined) return
    const abort = new AbortController()
    setLoaded({ [root]: { state: 'loading' } })
    void listFiles(root, abort.signal).then(
      (listing) => { setLoaded({ [root]: { state: 'ready', listing } }) },
      () => { if (!abort.signal.aborted) setLoaded({ [root]: { state: 'error' } }) },
    )
    return () => { abort.abort() }
  }, [listFiles, open, root])

  const load = (path: string): void => {
    if (loaded[path]?.state === 'loading') return
    setLoaded(current => ({ ...current, [path]: { state: 'loading' } }))
    void listFiles(path).then(
      (listing) => { setLoaded(current => ({ ...current, [path]: { state: 'ready', listing } })) },
      () => { setLoaded(current => ({ ...current, [path]: { state: 'error' } })) },
    )
  }
  const toggle = (path: string): void => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(path)) next.delete(path)
      else { next.add(path); if (loaded[path] === undefined) load(path) }
      return next
    })
  }
  const refresh = (): void => {
    if (root === undefined) return
    setExpanded(new Set())
    setLoaded({})
    load(root)
  }

  const rootNode = root === undefined ? undefined : loaded[root]
  return (
    <>
      <Tooltip label={t('title')} side="bottom" delayMs={500}>
        <button type="button" className={css.trigger} aria-label={t('title')} aria-pressed={open} onClick={() => { setOpen(value => !value) }}>
          {open ? <IconFolderOpen16 size={16} /> : <IconFolderClose16 size={16} />}
        </button>
      </Tooltip>
      {open && (
        <section className={css.root} aria-label={t('title')}>
          <header className={css.header}>
            <span>{workspace?.title ?? t('title')}</span>
            <button type="button" className={css.refresh} onClick={refresh} disabled={root === undefined} aria-label={t('refresh')}>↻</button>
          </header>
          {workspace === undefined && <p className={css.status}>{t('empty')}</p>}
          {workspace !== undefined && (
            <div className={css.tree} role="tree">
              {rootNode?.state === 'loading' && <p className={css.status}>{t('loading')}</p>}
              {rootNode?.state === 'error' && <p className={css.status}>{t('error')}</p>}
              {rootNode?.listing !== undefined && (
                <DirectoryRows
                  listing={rootNode.listing} depth={0} expanded={expanded} loaded={loaded}
                  toggle={toggle} openPath={openPath} t={t}
                />
              )}
            </div>
          )}
        </section>
      )}
    </>
  )
}

function DirectoryRows({ listing, depth, expanded, loaded, toggle, openPath, t }: {
  listing: DirectoryListing
  depth: number
  expanded: ReadonlySet<string>
  loaded: Readonly<Record<string, LoadedNode>>
  toggle: (path: string) => void
  openPath: (path: string) => Promise<void>
  t: ProjectExplorerProps['t']
}) {
  const rows = useMemo(() => [
    ...listing.entries.map(entry => ({ ...entry, kind: 'directory' as const })),
    ...(listing.files ?? []).map(entry => ({ ...entry, kind: 'file' as const })),
  ].filter(entry => !entry.hidden), [listing])
  return <>{rows.map((row) => {
    const open = expanded.has(row.path)
    const child = loaded[row.path]
    if (row.kind === 'file') {
      const visual = classifyFileVisual(row.name)
      return (
        <button key={row.path} type="button" role="treeitem" className={css.row}
          style={{ paddingLeft: 10 + depth * 14 }} title={row.path}
          onDoubleClick={() => { void openPath(row.path) }}>
          <span className={[css.fileIcon, FILE_TONE_CLASS[visual.tone]].filter(Boolean).join(' ')} aria-hidden="true">{visual.label}</span>
          <span className={css.name}>{row.name}</span>
        </button>
      )
    }
    return (
      <div key={row.path} role="treeitem" aria-expanded={open}>
        <button type="button" className={css.row} style={{ paddingLeft: 4 + depth * 14 }} onClick={() => { toggle(row.path) }} title={row.path}>
          <IconTriangleRightFill14 className={open ? css.chevronOpen : css.chevron} size={12} />
          {open ? <IconFolderOpen16 size={16} /> : <IconFolderClose16 size={16} />}
          <span className={css.name}>{row.name}</span>
        </button>
        {open && child?.state === 'loading' && <p className={css.nestedStatus}>{t('loading')}</p>}
        {open && child?.state === 'error' && <p className={css.nestedStatus}>{t('error')}</p>}
        {open && child?.listing !== undefined && (
          <DirectoryRows
            listing={child.listing} depth={depth + 1} expanded={expanded} loaded={loaded}
            toggle={toggle} openPath={openPath} t={t}
          />
        )}
      </div>
    )
  })}</>
}
