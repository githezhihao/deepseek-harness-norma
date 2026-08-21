import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import { SlotRegistry } from '@deepseek-ai/dsh-client-runtime/client'
import { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import { apply, inject } from '@deepseek-ai/dsh-client-ui-project-explorer/client'

describe('ui-project-explorer apply', () => {
  it('registers and disposes its Workspace header action through the real slot registry', async () => {
    const ctx = new Context()
    await ctx.plugin(SlotRegistry).await()
    const slots = ctx.get('slots') as SlotRegistry
    slots.register({ name: 'root', children: { 'sidebar.workspaces.headerAction': { kind: 'list', scope: 'root' } } } as never, () => null)
    ctx.provide('locale', new LocaleRuntime(ctx))
    ctx.provide('workspaces', { listFiles: vi.fn(), openPath: vi.fn() })

    const fiber = ctx.plugin({ inject: [...inject], apply })
    await fiber.await()
    expect(slots.entries('sidebar.workspaces.headerAction')).toHaveLength(1)
    expect(slots.entries('sidebar.workspaces.headerAction')[0]?.component).toBeDefined()
    await fiber.dispose()
    expect(slots.entries('sidebar.workspaces.headerAction')).toHaveLength(0)
  })
})
