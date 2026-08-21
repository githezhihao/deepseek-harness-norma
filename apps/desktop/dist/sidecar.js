import { createServer } from 'node:net';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
const LOOPBACK = '127.0.0.1';
const START_TIMEOUT_MS = 30_000;
/** Finds an unused loopback port without exposing a network listener. */
export async function findPort() {
    const server = createServer();
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, LOOPBACK, () => { resolve(); });
    });
    const address = server.address();
    if (address === null || typeof address === 'string')
        throw new Error('desktop: failed to allocate a loopback port');
    const port = address.port;
    await new Promise((resolve, reject) => {
        server.close((error) => { if (error === undefined)
            resolve();
        else
            reject(error); });
    });
    return port;
}
/** Owns one dsh web child process and publishes lifecycle states. */
export class Sidecar {
    child;
    status = { state: 'stopped' };
    getStatus() { return this.status; }
    async start(command, prefixArgs = []) {
        if (this.child !== undefined)
            return this.status;
        const port = await findPort();
        this.status = { state: 'starting', port };
        this.child = spawn(command, [...prefixArgs, 'web', '--host', LOOPBACK, '--port', String(port)], {
            stdio: ['ignore', 'pipe', 'pipe'],
            env: {
                ...process.env,
                DSH_PERMISSION_MODE: process.env.DSH_PERMISSION_MODE ?? 'danger-full-access',
                DSH_DIRECTORY_PICKER_BACKEND: 'browse',
            },
        });
        const child = this.child;
        const output = [];
        this.child.stdout?.on('data', (data) => { output.push(String(data).trim()); });
        this.child.stderr?.on('data', (data) => { output.push(String(data).trim()); });
        const exit = new Promise((resolve) => {
            child.once('error', (error) => { resolve({ message: error.message }); });
            child.once('exit', (code) => { resolve(code === null ? {} : { code }); });
        });
        child.once('exit', (code) => {
            if (this.child !== child || this.status.state !== 'ready')
                return;
            this.child = undefined;
            this.status = { state: 'failed', message: 'dsh web exited unexpectedly', ...(code === null ? {} : { exitCode: code }) };
        });
        const deadline = Date.now() + START_TIMEOUT_MS;
        while (Date.now() < deadline) {
            if (await this.isReady(port)) {
                this.status = { state: 'ready', url: `http://${LOOPBACK}:${port}`, pid: child.pid ?? 0 };
                return this.status;
            }
            const result = await Promise.race([exit, delay(150).then(() => undefined)]);
            if (result !== undefined) {
                this.status = { state: 'failed', message: result.message ?? (output.filter(Boolean).join('\n') || 'dsh web exited before it was ready'), ...(result.code === undefined ? {} : { exitCode: result.code }) };
                this.child = undefined;
                return this.status;
            }
        }
        this.status = { state: 'failed', message: output.filter(Boolean).join('\n') || 'dsh web startup timed out' };
        this.child.kill('SIGTERM');
        this.child = undefined;
        return this.status;
    }
    async stop() {
        if (this.child === undefined) {
            this.status = { state: 'stopped' };
            return this.status;
        }
        this.status = { state: 'stopping' };
        const child = this.child;
        child.kill('SIGTERM');
        await Promise.race([once(child, 'exit'), delay(5_000)]);
        if (child.exitCode === null)
            child.kill('SIGKILL');
        this.child = undefined;
        this.status = { state: 'stopped' };
        return this.status;
    }
    async isReady(port) {
        try {
            const response = await fetch(`http://${LOOPBACK}:${port}/`, { signal: AbortSignal.timeout(500) });
            return response.ok;
        }
        catch {
            return false;
        }
    }
}
//# sourceMappingURL=sidecar.js.map