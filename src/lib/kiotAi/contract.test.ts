import { describe, expect, it } from 'vitest';
import { confidenceBand, confidenceLabel, isPreviewImage, KIOT_AI_DEMO_MATCHES, mayConfirmRealProduct } from './contract';

describe('Kiot AI phase-one demo and confidence UI', () => {
  it('keeps all demo items disconnected from real Kiot IDs, SKUs and inventory', () => {
    expect(KIOT_AI_DEMO_MATCHES).toHaveLength(3);
    for (const c of KIOT_AI_DEMO_MATCHES) {
      expect(c.source).toBe('demo');
      expect(c.productId).toBeNull();
      expect(c.sku).toBeNull();
      expect(c.inventory).toBeNull();
      expect(mayConfirmRealProduct(c)).toBe(false);
      expect(c.confidence).toBeGreaterThanOrEqual(0);
      expect(c.confidence).toBeLessThanOrEqual(100);
    }
  });
  it('does not present similarity bins as guaranteed verified matches', () => {
    expect(confidenceBand(92)).toBe('strong');
    expect(confidenceBand(89)).toBe('review');
    expect(confidenceBand(70)).toBe('review');
    expect(confidenceBand(69)).toBe('uncertain');
    expect(confidenceBand(null)).toBe('unknown');
    expect(confidenceBand(Number.NaN)).toBe('unknown');
    expect(confidenceLabel(92)).toBe('Gợi ý phù hợp nhất');
    expect(confidenceLabel(64)).toBe('Độ tin cậy thấp');
  });
  it('only allows server-identified real items to be marked confirmable', () => {
    const example = KIOT_AI_DEMO_MATCHES[0];
    expect(mayConfirmRealProduct({ ...example, source:'kiot', productId:'77', sku:null })).toBe(false);
    expect(mayConfirmRealProduct({ ...example, source:'kiot', productId:'77', sku:'VASE77' })).toBe(true);
  });
  it('checks upload type and size before creating a local preview', () => {
    expect(isPreviewImage({ type:'image/jpeg', size:1024 })).toBe(true);
    expect(isPreviewImage({ type:'image/png', size:12*1024*1024 })).toBe(true);
    expect(isPreviewImage({ type:'image/webp', size:2048 })).toBe(true);
    expect(isPreviewImage({ type:'image/svg+xml', size:1024 })).toBe(false);
    expect(isPreviewImage({ type:'image/heic', size:1024 })).toBe(false);
    expect(isPreviewImage({ type:'image/jpeg', size:0 })).toBe(false);
    expect(isPreviewImage({ type:'image/jpeg', size:12*1024*1024 + 1 })).toBe(false);
  });
});
