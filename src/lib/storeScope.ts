/** Only skip the global legacy store on explicitly audited independent routes.
 * Unknown and legacy routes retain their original full data loading.
 */
export type StoreScope = 'none' | 'dashboard' | 'all';

const INDEPENDENT = new Set([
  '/login', '/register', '/chinh-sach-bao-mat', '/reset-password', '/pending',
  '/biz/3k', '/biz/3k-area', '/showroom/3k', '/marketing/3k', '/distribution/3k',
  '/operations/3k', '/operations/3k-hr', '/operations/3k-accounting', '/k3-center',
  '/showroom/kiot-ai', '/biz/crm', '/leave', '/attendance', '/signals', '/signals/report',
]);
const DASHBOARD_KEYS = new Set(['brands', 'webContents', 'socialPosts', 'videos', 'orders']);

export function storeScopeForPath(path: string): StoreScope {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (normalized === '/') return 'dashboard';
  if (INDEPENDENT.has(normalized) || /^\/k3\/unit\/[^/]+$/.test(normalized)) return 'none';
  return 'all';
}
export function storeKeysForScope<T extends string>(keys: readonly T[], scope: StoreScope): T[] {
  return keys.filter(key => scope === 'all' || (scope === 'dashboard' && DASHBOARD_KEYS.has(key)));
}

/** Bound active collection readers; abort prevents queued work from starting. */
export async function mapStoreReads<T, R>(items: readonly T[], read: (item: T) => Promise<R>, signal: AbortSignal, limit = 4): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length && !signal.aborted) {
      const i = cursor++;
      results[i] = await read(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  if (signal.aborted) throw new Error('Store read cancelled');
  return results;
}
