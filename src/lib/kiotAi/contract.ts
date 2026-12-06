/**
 * Kiot AI presentation contract.
 *
 * Phase 1 is deliberately read-only and offline. These sample candidates are
 * NOT real KiotViet SKUs, and their scores are NOT measured probabilities.
 * Later, a trusted server matcher will return the same typed shape with real
 * KiotViet IDs, calibrated confidences and server-scoped inventory.
 */
export interface KiotAiCandidate {
  source: 'demo' | 'kiot';
  id: string;
  productId: string | null;
  name: string;
  sku: string | null;
  confidence: number | null;
  category: string;
  reason: string;
  imageUrl: string | null;
  inventory: Array<{ branchId: string; branchName: string; available: number }> | null;
}

export type KiotAiPhase = 'idle' | 'ready' | 'scanning' | 'demo-results' | 'not-connected';

export type ConfidenceBand = 'strong' | 'review' | 'uncertain' | 'unknown';

export function confidenceBand(value: number | null): ConfidenceBand {
  if (value == null || !Number.isFinite(value)) return 'unknown';
  if (value >= 90) return 'strong';
  if (value >= 70) return 'review';
  return 'uncertain';
}

export function confidenceLabel(value: number | null) {
  switch (confidenceBand(value)) {
    case 'strong': return 'Gợi ý phù hợp nhất';
    case 'review': return 'Cần đối chiếu';
    case 'uncertain': return 'Độ tin cậy thấp';
    default: return 'Chưa đánh giá';
  }
}

export function isPreviewImage(file: Pick<File, 'type' | 'size'>): boolean {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    && file.size > 0 && file.size <= 12 * 1024 * 1024;
}

/** Showing a sample score must never imply a verified SKU or inventory. */
export const KIOT_AI_DEMO_MATCHES: ReadonlyArray<KiotAiCandidate> = [
  {
    source: 'demo', id: 'demo-vase-lotus', productId: null, sku: null,
    name: 'Bình hoa men lam họa tiết sen', confidence: 92,
    category: 'Bình hoa', reason: 'Dáng cao, cổ thon, họa tiết men lam tương tự',
    imageUrl: null, inventory: null,
  },
  {
    source: 'demo', id: 'demo-vase-floral', productId: null, sku: null,
    name: 'Bình hoa men lam họa tiết hoa', confidence: 78,
    category: 'Bình hoa', reason: 'Tương tự về men và hình dáng, khác họa tiết',
    imageUrl: null, inventory: null,
  },
  {
    source: 'demo', id: 'demo-vase-classic', productId: null, sku: null,
    name: 'Bình hoa dáng cổ điển', confidence: 64,
    category: 'Bình hoa', reason: 'Cùng nhóm sản phẩm, cần thêm ảnh để phân biệt',
    imageUrl: null, inventory: null,
  },
];

export function mayConfirmRealProduct(candidate: KiotAiCandidate): boolean {
  return candidate.source === 'kiot'
    && !!candidate.productId && !!candidate.sku;
}
