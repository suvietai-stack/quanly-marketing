import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthReadTimeout, authRead, withAuthDeadline, AUTH_READ_TIMEOUT_MS } from './auth-read';

afterEach(() => vi.useRealTimers());
describe('bounded startup reads', () => {
  it('returns a verified response without waiting for the deadline', async () => {
    const result = { data: { id: 'A' }, error: null };
    expect(await authRead(async () => result)).toEqual(result);
  });
  it('rejects and cancels a hung transport even when it ignores abort', async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal;
    const request = withAuthDeadline(s => { signal = s; return new Promise<never>(() => {}); }, 100);
    const assertion = expect(request).rejects.toBeInstanceOf(AuthReadTimeout);
    await vi.advanceTimersByTimeAsync(100);
    await assertion;
    expect(signal.aborted).toBe(true);
  });
  it('returns an error, not an authorized profile, on timeout', async () => {
    vi.useFakeTimers();
    const pending = authRead(() => new Promise<never>(() => {}));
    await vi.advanceTimersByTimeAsync(AUTH_READ_TIMEOUT_MS);
    expect(await pending).toMatchObject({ data: null, error: { code: '57014' } });
  });
  it('preserves a real permission denial', async () => {
    const result = { data: null, error: { code: '42501' } };
    expect(await authRead(async () => result)).toEqual(result);
    expect(await authRead(async () => { throw { code: '42501', status: 403 }; })).toMatchObject({ data: null, error: { code: '42501', status: 403 } });
  });
});
