import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { isScanPhoto } from './match';

export const scanKiotAi = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(value => z.object({
    photo: z.string().refine(isScanPhoto, 'Ảnh không hợp lệ hoặc quá lớn.'),
  }).parse(value))
  .handler(async ({ data, context }) => {
    const db = context.supabase as unknown as SupabaseClient;
    const { data: active, error } = await db.rpc('community_active');
    if (error || !active) throw new Error('Chỉ nhân viên Base đang hoạt động mới dùng được Kiot AI.');
    const { scanKiotPhoto } = await import('./scan.server');
    return scanKiotPhoto(db, data.photo);
  });

export const searchKiotAiByName = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(value => z.object({
    photo: z.string().refine(isScanPhoto, 'Ảnh không hợp lệ hoặc quá lớn.'),
    name: z.string().trim().min(2).max(80),
  }).parse(value))
  .handler(async ({ data, context }) => {
    const db = context.supabase as unknown as SupabaseClient;
    const { data: active, error } = await db.rpc('community_active');
    if (error || !active) throw new Error('Chỉ nhân viên Base đang hoạt động mới dùng được Kiot AI.');
    const { searchKiotByName } = await import('./scan.server');
    return searchKiotByName(db, data.photo, data.name);
  });

/** Super Admin: lập "dấu vân tay hình ảnh" cho ảnh KiotViet, mỗi lần một lô. */
export const indexKiotAiVisual = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase as unknown as SupabaseClient;
    const { indexKiotVisualBatch } = await import('./scan.server');
    const batch = await indexKiotVisualBatch(db, 60);
    const { data } = await db.rpc('kiot_visual_stats' as never);
    return { ...batch, stats: (data ?? null) as { with_image: number; indexed: number; failed: number } | null };
  });

export const kiotAiVisualStats = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase as unknown as SupabaseClient;
    const { data, error } = await db.rpc('kiot_visual_stats' as never);
    if (error) throw new Error('Chưa đọc được thống kê chỉ mục ảnh.');
    return data as unknown as { with_image: number; indexed: number; failed: number };
  });
