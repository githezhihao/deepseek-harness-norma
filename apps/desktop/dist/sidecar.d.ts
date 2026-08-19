import type { SidecarStatus } from './types.ts'
/** Finds an unused loopback port without exposing a network listener. */
export declare function findPort(): Promise<number>
/** Owns one dsh web child process and publishes lifecycle states. */
export declare class Sidecar {
  private child
  private status
  getStatus(): SidecarStatus
  start(command: string, prefixArgs?: readonly string[]): Promise<SidecarStatus>
  stop(): Promise<SidecarStatus>
  private isReady
}
//# sourceMappingURL=sidecar.d.ts.map
