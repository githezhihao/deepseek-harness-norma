/** Visual category used by the project tree's compact file badge. */
export type FileTone = 'blue' | 'cyan' | 'green' | 'yellow' | 'orange' | 'red' | 'purple' | 'pink' | 'muted'

/** Compact file badge derived from a filename, following common VS Code icon-theme conventions. */
export interface FileVisual {
  label: string
  tone: FileTone
}

const EXTENSIONS: Readonly<Record<string, FileVisual>> = {
  ts: { label: 'TS', tone: 'blue' }, tsx: { label: 'TS', tone: 'blue' },
  js: { label: 'JS', tone: 'yellow' }, jsx: { label: 'JS', tone: 'yellow' },
  mjs: { label: 'JS', tone: 'yellow' }, cjs: { label: 'JS', tone: 'yellow' },
  json: { label: '{}', tone: 'yellow' }, jsonc: { label: '{}', tone: 'yellow' },
  md: { label: 'MD', tone: 'blue' }, mdx: { label: 'MD', tone: 'blue' },
  py: { label: 'PY', tone: 'cyan' }, pyw: { label: 'PY', tone: 'cyan' },
  css: { label: '#', tone: 'purple' }, scss: { label: '#', tone: 'purple' },
  sass: { label: '#', tone: 'purple' }, less: { label: '#', tone: 'purple' },
  html: { label: '<>', tone: 'orange' }, htm: { label: '<>', tone: 'orange' },
  vue: { label: 'V', tone: 'green' }, svelte: { label: 'S', tone: 'orange' },
  sh: { label: '>_', tone: 'green' }, bash: { label: '>_', tone: 'green' }, zsh: { label: '>_', tone: 'green' },
  yml: { label: 'Y', tone: 'red' }, yaml: { label: 'Y', tone: 'red' }, toml: { label: 'T', tone: 'muted' },
  sql: { label: 'DB', tone: 'cyan' }, csv: { label: 'CSV', tone: 'green' }, tsv: { label: 'TSV', tone: 'green' },
  png: { label: 'IMG', tone: 'pink' }, jpg: { label: 'IMG', tone: 'pink' }, jpeg: { label: 'IMG', tone: 'pink' },
  gif: { label: 'IMG', tone: 'pink' }, webp: { label: 'IMG', tone: 'pink' }, svg: { label: 'SVG', tone: 'orange' },
  pdf: { label: 'PDF', tone: 'red' }, doc: { label: 'DOC', tone: 'blue' }, docx: { label: 'DOC', tone: 'blue' },
  xls: { label: 'XLS', tone: 'green' }, xlsx: { label: 'XLS', tone: 'green' },
  rs: { label: 'RS', tone: 'orange' }, go: { label: 'GO', tone: 'cyan' }, java: { label: 'J', tone: 'red' },
  c: { label: 'C', tone: 'blue' }, h: { label: 'H', tone: 'purple' }, cpp: { label: 'C+', tone: 'blue' },
  swift: { label: 'SW', tone: 'orange' }, lock: { label: 'L', tone: 'muted' },
}

const SPECIAL_NAMES: Readonly<Record<string, FileVisual>> = {
  dockerfile: { label: 'DK', tone: 'blue' },
  makefile: { label: 'MK', tone: 'purple' },
  license: { label: 'LIC', tone: 'yellow' },
}

/**
 * Resolve a stable badge without reading file contents.
 * @param name - Filename or basename to classify.
 * @returns the compact label and color category.
 */
export function classifyFileVisual(name: string): FileVisual {
  const normalized = name.toLowerCase()
  const special = SPECIAL_NAMES[normalized]
  if (special !== undefined) return special
  if (normalized.startsWith('.env')) return { label: 'ENV', tone: 'yellow' }
  const extension = normalized.includes('.') ? normalized.slice(normalized.lastIndexOf('.') + 1) : ''
  return EXTENSIONS[extension] ?? { label: 'F', tone: 'muted' }
}
