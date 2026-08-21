import { describe, expect, it } from 'vitest'
import { classifyFileVisual } from '../src/client/file-visual.ts'

describe('project explorer file visuals', () => {
  it.each([
    ['component.tsx', { label: 'TS', tone: 'blue' }],
    ['package.json', { label: '{}', tone: 'yellow' }],
    ['README.md', { label: 'MD', tone: 'blue' }],
    ['query.sql', { label: 'DB', tone: 'cyan' }],
    ['Dockerfile', { label: 'DK', tone: 'blue' }],
    ['.env.local', { label: 'ENV', tone: 'yellow' }],
    ['archive.unknown', { label: 'F', tone: 'muted' }],
  ] as const)('classifies %s', (name, expected) => {
    expect(classifyFileVisual(name)).toEqual(expected)
  })
})
