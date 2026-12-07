import { describe, expect, it, vi } from 'vitest';
import { mapStoreReads, storeKeysForScope, storeScopeForPath } from './storeScope';
import { readAllPages } from './storeRead';

describe('route-scoped global store', () => {
  it('skips legacy data on independent 3K, CRM, leave and Kiot routes', () => {
    for (const path of ['/login','/biz/3k','/biz/3k-area','/marketing/3k','/distribution/3k','/showroom/3k','/operations/3k','/operations/3k-hr','/operations/3k-accounting','/k3-center','/k3/unit/a','/biz/crm','/signals','/leave','/attendance','/showroom/kiot-ai/']) expect(storeScopeForPath(path)).toBe('none');
  });
  it('keeps the dashboard work sources and falls back to full loading on old routes', () => {
    const keys = ['brands','webContents','socialPosts','videos','orders','keywords','websites','seoChecks'];
    expect(storeKeysForScope(keys, storeScopeForPath('/'))).toEqual(keys.slice(0,5));
    for (const path of ['/orders','/settings','/websites/a','/social/a','/unknown']) expect(storeKeysForScope(keys, storeScopeForPath(path))).toEqual(keys);
    expect(storeKeysForScope(keys,'none')).toEqual([]);
  });
  it('bounds parallel reads, preserving ordering', async () => {
    let active = 0, peak = 0;
    const result = await mapStoreReads([1,2,3,4,5,6,7], async n => {
      active++; peak = Math.max(peak,active);
      await Promise.resolve(); active--; return n * 2;
    }, new AbortController().signal);
    expect(peak).toBe(4);
    expect(result).toEqual([2,4,6,8,10,12,14]);
  });
  it('does not start queued collections after changing scope', async () => {
    const controller = new AbortController();
    const read = vi.fn(async (n: number) => { controller.abort(); return n; });
    await expect(mapStoreReads([1,2,3,4,5],read,controller.signal)).rejects.toThrow('cancelled');
    expect(read).toHaveBeenCalledTimes(1);
  });
  it('cancels in-flight pagination even if the transport ignores abort', async () => {
    const controller = new AbortController();
    let inner: AbortSignal | undefined;
    const pending = readAllPages((_f,_t,signal) => { inner = signal; return new Promise(() => {}); },500,20000,controller.signal);
    await Promise.resolve();
    controller.abort();
    await expect(pending).rejects.toThrow('cancelled');
    expect(inner?.aborted).toBe(true);
  });
});
