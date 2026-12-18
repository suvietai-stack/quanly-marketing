/** Bound startup reads, even if a transport ignores AbortSignal. Never retry writes here. */
export const AUTH_READ_TIMEOUT_MS = 12_000;
export class AuthReadTimeout extends Error {
  constructor() { super('Không nhận được phản hồi xác thực đúng hạn.'); this.name = 'AuthReadTimeout'; }
}
export async function withAuthDeadline<T>(read: (signal: AbortSignal) => PromiseLike<T>, timeoutMs = AUTH_READ_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => { reject(new AuthReadTimeout()); controller.abort(); }, timeoutMs);
  });
  try {
    return await Promise.race([Promise.resolve().then(() => read(controller.signal)), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

/** Convert transport exceptions to the same error shape as PostgREST; never invent a successful read. */
export async function authRead<T extends { data: unknown; error: unknown }>(read: (signal: AbortSignal) => PromiseLike<T>): Promise<T | { data: null; error: { code: string; message: string; status?: number } }> {
  try { return await withAuthDeadline(read); }
  catch (error) {
    const e = error as { code?: string; message?: string; status?: number } | null;
    return { data: null, error: { code: error instanceof AuthReadTimeout ? '57014' : e?.code ?? 'NETWORK', message: e?.message ?? 'Không kết nối được dịch vụ xác thực.', status: e?.status } };
  }
}
