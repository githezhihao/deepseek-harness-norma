import { describe, expect, it } from 'vitest'
import { findPort, Sidecar } from '../src/sidecar.ts'

describe('desktop sidecar primitives', () => {
  it('allocates a loopback port', async () => {
    const port = await findPort()
    expect(port).toBeGreaterThan(0)
    expect(port).toBeLessThan(65_536)
  })

  it('reports a missing executable without waiting for the startup timeout', async () => {
    const sidecar = new Sidecar()
    const status = await sidecar.start('/definitely/missing/dsh')
    expect(status.state).toBe('failed')
    if (status.state === 'failed') expect(status.message).toContain('ENOENT')
  })
})
