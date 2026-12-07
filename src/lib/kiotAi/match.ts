/**
 * Kiot AI matching rules (owner decision 2026-12-06):
 * 1. Input is only a photo.
 * 2. AI reads the photo, we look up KiotViet products (kiot_products) and AI
 *    compares the photo with each candidate's own KiotViet photo/name.
 * 3. If nothing is a confident match, AI searches the web (Google-like) for
 *    what people usually call the item, we look up KiotViet again with those
 *    names, and AI compares again.
 * 4. Results are real KiotViet codes with a match percentage.
 */

export const STRONG_MATCH = 70;
export const MAX_RESULTS = 5;

export interface KiotProductRow {
  kiot_id: number;
  code: string;
  name: string;
  category_tree: string | null;
  attributes: string[] | null;
  base_price: number | null;
  on_hand: number | null;
  image_url: string | null;
  hits?: number;
}

/**
 * Loại món: AI phải chọn đúng 1 loại trước, rồi chỉ tra KiotViet trong loại đó
 * (lỗi 06/12: chén uống trà bị gợi ý lọ lục bình). Từ đồng nghĩa lấy từ tên hàng KiotViet thật.
 */
export const PRODUCT_TYPES: Record<string, { label: string; words: string[] }> = {
  chen: { label: 'chén/tách/ly uống trà', words: ['chén', 'tách', 'ly', 'cốc', 'ấm chén', 'bộ trà', 'bộ ấm'] },
  coc: { label: 'cốc/ca/ly', words: ['cốc', 'ca', 'ly', 'tách', 'chén'] },
  am: { label: 'ấm trà/bộ ấm chén', words: ['ấm', 'bộ ấm', 'ấm chén', 'bộ trà'] },
  bat: { label: 'bát/tô', words: ['bát', 'tô', 'âu', 'bộ bát'] },
  dia: { label: 'đĩa', words: ['đĩa', 'điã', 'đĩa treo', 'đĩa sâu'] },
  bo_do_an: { label: 'bộ đồ ăn', words: ['bộ', 'set', 'sét', 'combo', 'bát', 'đĩa'] },
  binh_hut_loc: { label: 'bình hút lộc/bình thờ', words: ['bình hút lộc', 'bhl', 'bhtl', 'hút lộc', 'bình'] },
  binh: { label: 'bình/lọ hoa/lục bình', words: ['bình', 'lọ', 'lục bình', 'bhl'] },
  lo: { label: 'lọ hoa', words: ['lọ', 'bình', 'lục bình'] },
  choe_hu: { label: 'choé/hũ/chum/vò/nậm', words: ['chóe', 'choé', 'hũ', 'chum', 'vò', 'nậm', 'lu', 'thố'] },
  den: { label: 'đèn', words: ['đèn', 'dèn', 'chân đèn'] },
  tuong: { label: 'tượng/linh vật', words: ['tượng', 'con', 'heo', 'lợn', 'ngựa', 'rồng', 'hạc', 'chó', 'dê', 'phệ', 'ông'] },
  do_tho: { label: 'đồ thờ (mâm, đỉnh, đôn, ống hương, kỷ)', words: ['mâm', 'đỉnh', 'đôn', 'ống hương', 'bát hương', 'kỷ', 'chân nến', 'đài', 'nậm', 'gác'] },
  khay: { label: 'khay/mâm', words: ['khay', 'mâm'] },
  khac: { label: 'khác', words: [] },
};
export type ProductType = keyof typeof PRODUCT_TYPES;
export const productTypeKeys = Object.keys(PRODUCT_TYPES);
export function typeWords(type: string | undefined | null): string[] {
  return type && PRODUCT_TYPES[type] ? PRODUCT_TYPES[type].words : [];
}

export interface PhotoLook {
  type: string;
  shape: string;
  category: string;
  names: string[];
  keywords: string[];
  description: string;
}

export interface Verdict { code: string; confidence: number; reason: string }

export type MatchVia = 'photo' | 'name' | 'web';

export interface KiotAiMatch {
  kiotId: number;
  code: string;
  name: string;
  category: string | null;
  imageUrl: string | null;
  price: number | null;
  onHand: number | null;
  confidence: number;
  reason: string;
  via: MatchVia;
  imageScore?: number | null;
  nameScore?: number;
  /** Internal ranking only; cleared from client results. */
  screeningScore?: number;
}

/** A web reference ("Tham khảo trên mạng"): what sellers call the item, with a picture. */
export interface WebRef { name: string; url: string | null; imageUrl: string | null }

export interface KiotAiScanResult {
  look: PhotoLook;
  matches: KiotAiMatch[];
  usedWeb: boolean;
  webNames: string[];
  webRefs: WebRef[];
  searched: number;
  webSource?: 'google' | 'openai' | 'none';
  webSourceCount?: number;
  partial?: boolean;
}

export const MAX_WEB_REFS = 3;
/** Below STRONG_MATCH we show only the closest few and the web references. */
export const WEAK_RESULTS = 3;
/** Pass 1 shortlists this many codes; pass 2 re-checks up to VERIFY_COUNT of them image-to-image. */
export const SHORTLIST = 8;
export const VERIFY_COUNT = 8;
/** Step 1 looks at this many photos of the same type, SCREEN_CHUNK per AI call. */
export const SCREEN_POOL = 240;
export const SCREEN_CHUNK = 24;
export const SCREEN_PICKS = 5;
/** A code with a photo that pass 2 did not look at cannot outrank the ones it confirmed. */
export const UNVERIFIED_CAP = 50;

const clean = (v: unknown, max = 80) => typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '';
const list = (v: unknown, n: number, max = 60) => Array.isArray(v)
  ? [...new Set(v.map(x => clean(x, max)).filter(x => x.length >= 2))].slice(0, n) : [];

/** Tolerant parse of a JSON object the model returned (may be wrapped in ``` fences). */
export function parseJsonObject(raw: string | null | undefined): Record<string, unknown> | null {
  if (!raw) return null;
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const value = JSON.parse(raw.slice(start, end + 1));
    return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null;
  } catch { return null; }
}

export function parseLook(raw: string | null | undefined): PhotoLook | null {
  const o = parseJsonObject(raw);
  if (!o) return null;
  const rawType = clean(o.type, 30).toLowerCase();
  const look: PhotoLook = {
    type: PRODUCT_TYPES[rawType] ? rawType : 'khac',
    shape: describeShape(o.shape),
    category: clean(o.category, 60),
    names: list(o.names, 6),
    keywords: list(o.keywords, 12, 40),
    description: clean(o.description, 300),
  };
  return look.names.length || look.keywords.length || look.category || look.type !== 'khac' ? look : null;
}

function describeShape(v: unknown): string {
  if (!v || typeof v !== 'object') return '';
  const o = v as Record<string, unknown>;
  const parts = [
    o.spout === true ? 'có vòi' : o.spout === false ? 'không vòi' : '',
    o.lid === true ? 'có nắp' : o.lid === false ? 'không nắp' : '',
    o.handle === true ? 'có quai' : o.handle === false ? 'không quai' : '',
    clean(o.height_vs_width, 20), clean(o.size, 20),
  ];
  return parts.filter(Boolean).join(', ');
}

/** Text "fingerprint" of what an image looks like; the same recipe for shop photos and KiotViet photos. */
export function fingerprint(look: PhotoLook): string {
  const type = PRODUCT_TYPES[look.type]?.label ?? look.type;
  return [`Loại: ${type}`, look.shape && `Dáng: ${look.shape}`, look.category && `Tên loại: ${look.category}`,
    look.keywords.length ? `Đặc điểm: ${look.keywords.join(', ')}` : '', look.description && `Mô tả: ${look.description}`]
    .filter(Boolean).join('. ').slice(0, 1500);
}

/** Visual neighbours first (they were found by image), then name-search rows, no duplicates. */
export function unionCandidates(visual: KiotProductRow[], byName: KiotProductRow[], limit: number): KiotProductRow[] {
  const seen = new Set<string>();
  const out: KiotProductRow[] = [];
  const vis = visual.filter(r => r.image_url);
  const named = pickCandidates(byName, limit);
  const take = (r: KiotProductRow) => { const k = r.code.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(r); } };
  // Interleave: 2 visual, 1 by name, so both sources reach the AI judge.
  let i = 0, j = 0;
  while (out.length < limit && (i < vis.length || j < named.length)) {
    if (i < vis.length) take(vis[i++]);
    if (i < vis.length && out.length < limit) take(vis[i++]);
    if (j < named.length && out.length < limit) take(named[j++]);
  }
  return out.slice(0, limit);
}

export function parseWebNames(raw: string | null | undefined): string[] {
  const o = parseJsonObject(raw);
  if (!o) return [];
  return [...list(o.names, 6), ...list(o.keywords, 8, 40)].slice(0, 12);
}

const httpsUrl = (v: unknown) => {
  const s = clean(v, 500);
  try { return s && new URL(s).protocol === 'https:' ? s : null; } catch { return null; }
};

export function parseWebRefs(raw: string | null | undefined): WebRef[] {
  const o = parseJsonObject(raw);
  const items = Array.isArray(o?.refs) ? o!.refs as unknown[] : [];
  const seen = new Set<string>();
  const out: WebRef[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const name = clean(r.name, 80);
    if (name.length < 2 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ name, url: httpsUrl(r.url), imageUrl: httpsUrl(r.image_url) });
    if (out.length >= MAX_WEB_REFS) break;
  }
  return out;
}

export function clampConfidence(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Only codes the AI was actually shown are accepted; unknown codes are dropped. */
export function parseVerdicts(raw: string | null | undefined, allowed: Set<string>): Verdict[] {
  const o = parseJsonObject(raw);
  const items = Array.isArray(o?.matches) ? o!.matches as unknown[] : [];
  const seen = new Set<string>();
  const out: Verdict[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const code = clean(r.code, 100);
    const key = code.toLowerCase();
    if (!code || seen.has(key) || !allowed.has(key)) continue;
    seen.add(key);
    out.push({ code, confidence: clampConfidence(r.confidence), reason: clean(r.reason, 240) });
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

/** Search terms for kiot_products_search: names first (most specific), then keywords. */
export function searchTerms(...groups: string[][]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const g of groups) for (const t of g) {
    const term = clean(t, 40);
    const key = term.toLowerCase();
    if (term.length >= 2 && !seen.has(key)) { seen.add(key); out.push(term); }
  }
  return out.slice(0, 30);
}

/** Pick candidates to show the AI: prefer rows with a KiotViet photo, keep order (best hits first). */
export function pickCandidates(rows: KiotProductRow[], limit: number, exclude: Set<string> = new Set()): KiotProductRow[] {
  const fresh = rows.filter(r => !exclude.has(r.code.toLowerCase()));
  const withImg = fresh.filter(r => r.image_url);
  const noImg = fresh.filter(r => !r.image_url);
  return [...withImg, ...noImg].slice(0, limit);
}

export function toMatches(verdicts: Verdict[], rows: KiotProductRow[], via: MatchVia): KiotAiMatch[] {
  const byCode = new Map(rows.map(r => [r.code.toLowerCase(), r]));
  return verdicts.flatMap(v => {
    const r = byCode.get(v.code.toLowerCase());
    if (!r) return [];
    return [{
      kiotId: r.kiot_id, code: r.code, name: r.name,
      category: r.category_tree?.split('>>').pop()?.trim() || null,
      imageUrl: r.image_url, price: r.base_price == null ? null : Number(r.base_price),
      onHand: r.on_hand == null ? null : Number(r.on_hand),
      confidence: v.confidence, reason: v.reason, via,
    }];
  });
}

/** Merge two rounds, keep the higher score per code, best first. */
export function mergeMatches(a: KiotAiMatch[], b: KiotAiMatch[]): KiotAiMatch[] {
  const best = new Map<string, KiotAiMatch>();
  for (const m of [...a, ...b]) {
    const key = m.code.toLowerCase();
    const cur = best.get(key);
    if (!cur || m.confidence > cur.confidence) best.set(key, m);
  }
  return [...best.values()].sort((x, y) => y.confidence - x.confidence).slice(0, MAX_RESULTS);
}

/**
 * Replace pass-1 scores with the image-only pass-2 verdicts.
 * Codes with a photo that were not re-checked are capped, so a name guess never beats a real image match.
 */
export function applyVerdicts(matches: KiotAiMatch[], verdicts: Verdict[], checked: Set<string>): KiotAiMatch[] {
  if (!verdicts.length) return matches;
  const byCode = new Map(verdicts.map(v => [v.code.toLowerCase(), v]));
  return matches.map(m => {
    const key = m.code.toLowerCase();
    const v = byCode.get(key);
    if (v) return { ...m, confidence: v.confidence, reason: v.reason || m.reason };
    if (checked.has(key)) return { ...m, confidence: Math.min(m.confidence, 20) };
    return m.imageUrl ? { ...m, confidence: Math.min(m.confidence, UNVERIFIED_CAP) } : m;
  }).sort((a, b) => b.confidence - a.confidence);
}

/**
 * % khớp = tổng điểm các yếu tố có trọng số (AI chỉ chấm từng yếu tố 0-10, Base tự cộng).
 * Ví dụ ấm tử sa: dáng 9, nắp-vòi-quai 8, màu 9, hoa văn 10, cỡ 7 => 27+20+18+15+7 = 87%.
 */
export const SCORE_FACTORS = [
  { key: 'body', label: 'Dáng thân', weight: 30 },
  { key: 'parts', label: 'Nắp/vòi/quai/miệng', weight: 25 },
  { key: 'color', label: 'Màu đất/men', weight: 20 },
  { key: 'pattern', label: 'Hoa văn', weight: 15 },
  { key: 'size', label: 'Kích cỡ', weight: 10 },
] as const;
/** Khác loại món (chén vs lọ, ấm vs bình) thì tối đa chừng này %, dù men giống. */
export const OTHER_TYPE_CAP = 10;

export function scoreFactors(r: Record<string, unknown>): { confidence: number; reason: string } | null {
  let total = 0;
  const parts: string[] = [];
  for (const f of SCORE_FACTORS) {
    const n = Number(r[f.key]);
    if (r[f.key] == null || r[f.key] === '' || !Number.isFinite(n)) return null;
    const s = Math.max(0, Math.min(10, Math.round(n)));
    total += (f.weight * s) / 10;
    parts.push(`${f.label} ${s}/10`);
  }
  let confidence = Math.round(total);
  if (r.same_type === false) {
    confidence = Math.min(confidence, OTHER_TYPE_CAP);
    parts.unshift('Khác loại món');
  }
  const note = clean(r.note, 140);
  return { confidence, reason: parts.join(' · ') + (note ? `. ${note}` : '') };
}

/** Pass 2 verdicts: confidence is computed here from the factor scores, never taken from the AI. */
export function parseFactorVerdicts(raw: string | null | undefined, allowed: Set<string>): Verdict[] {
  const o = parseJsonObject(raw);
  const items = Array.isArray(o?.matches) ? o!.matches as unknown[] : [];
  const seen = new Set<string>();
  const out: Verdict[] = [];
  for (const item of items) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const code = clean(r.code, 100);
    const key = code.toLowerCase();
    if (!code || seen.has(key) || !allowed.has(key)) continue;
    const scored = scoreFactors(r);
    if (!scored) continue;
    seen.add(key);
    out.push({ code, ...scored });
  }
  return out.sort((a, b) => b.confidence - a.confidence);
}

/** Codes the AI picked in a screening round, in its order, only from the codes it was shown. */
export function parseCodes(raw: string | null | undefined, allowed: Set<string>, max: number): string[] {
  const o = parseJsonObject(raw);
  const items = Array.isArray(o?.codes) ? o!.codes as unknown[] : [];
  const out: string[] = [];
  for (const item of items) {
    const code = clean(item, 100);
    const key = code.toLowerCase();
    if (!code || !allowed.has(key) || out.some(c => c.toLowerCase() === key)) continue;
    out.push(code);
    if (out.length >= max) break;
  }
  return out;
}

/** Interleave each round's picks (1st of every round, then 2nd...), no duplicates. */
export function interleavePicks(rounds: string[][], limit: number): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < limit && rounds.some(r => i < r.length); i++) {
    for (const r of rounds) {
      const c = r[i];
      if (!c || seen.has(c.toLowerCase())) continue;
      seen.add(c.toLowerCase());
      out.push(c);
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function needsWebSearch(matches: KiotAiMatch[]): boolean {
  return !matches.length || matches[0].confidence < STRONG_MATCH;
}

/** Client-side guard for the photo we send: small JPEG data URL. */
export function isScanPhoto(dataUrl: string): boolean {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(dataUrl) && dataUrl.length <= 4_500_000;
}

/** Evidence from an actual provider response, not URLs invented by the model. */
export interface WebEvidence { name: string; url: string; imageUrl: string | null }
export function collectEvidence(values: unknown[], limit = 20): WebEvidence[] {
  const seen = new Set<string>(), out: WebEvidence[] = [];
  for (const x of values) {
    if (!x || typeof x !== 'object') continue;
    const r = x as Record<string, unknown>;
    const url = httpsUrl(r.url), name = clean(r.name, 180);
    if (!url || !name) continue;
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./,'');
    // One independent host counts once; mirrored links and repeated pages cannot inflate consensus.
    if (seen.has(host)) continue;
    seen.add(host); out.push({ name, url, imageUrl: httpsUrl(r.imageUrl) });
    if (out.length >= limit) break;
  }
  return out;
}
export function googleWebEvidence(raw: unknown): { refs: WebEvidence[]; labels: string[] } {
  const data = raw as {responses?: Array<{webDetection?: {pagesWithMatchingImages?: Array<{url?: string; pageTitle?: string; fullMatchingImages?: Array<{url?: string}>; partialMatchingImages?: Array<{url?: string}>}>; webEntities?: Array<{description?: string}>; bestGuessLabels?: Array<{label?: string}>}}>};
  const w = data?.responses?.[0]?.webDetection;
  return {
    refs: collectEvidence((w?.pagesWithMatchingImages ?? []).map(p => ({name:p.pageTitle?.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&'),url:p.url,imageUrl:p.fullMatchingImages?.[0]?.url ?? p.partialMatchingImages?.[0]?.url}))),
    labels: searchTerms((w?.bestGuessLabels ?? []).map(x => clean(x.label)), (w?.webEntities ?? []).map(x => clean(x.description))),
  };
}
/** Read real citations from Responses API, never the model's self-reported links. */
export function responseWebEvidence(raw: unknown): WebEvidence[] {
  const r = raw as {output?: Array<{content?: Array<{annotations?: Array<{type?: string;url?: string;title?: string}>}>;action?: {sources?: Array<{url?: string;title?: string}>}}>};
  return collectEvidence((r?.output ?? []).flatMap(o => [
    ...(o.content ?? []).flatMap(c => (c.annotations ?? []).filter(a => a.type === 'url_citation').map(a => ({name:a.title,url:a.url}))),
    ...(o.action?.sources ?? []).map(a => ({name:a.title,url:a.url})),
  ]));
}
/** Interleave all sources before limiting, and allow name-only rows in the pool. */
export function hybridCandidates(sources: KiotProductRow[][], limit: number): KiotProductRow[] {
  const out: KiotProductRow[] = [], seen = new Set<string>();
  for(let i=0; out.length<limit && sources.some(s=>i<s.length);i++) for(const source of sources) {
    const r=source[i]; if(!r || seen.has(r.code.toLowerCase())) continue;
    seen.add(r.code.toLowerCase()); out.push(r); if(out.length>=limit) break;
  }
  return out;
}
/** 70% image + 30% name. Missing image evidence cannot become a strong result. */
export function hybridVerdicts(raw: string | null | undefined, rows: KiotProductRow[], via: MatchVia, verified: boolean): KiotAiMatch[] {
  const obj=parseJsonObject(raw);
  const values=Array.isArray(obj?.matches)?obj.matches:[];
  const byCode=new Map(rows.map(r=>[r.code.toLowerCase(),r])), seen=new Set<string>();
  const out: KiotAiMatch[]=[];
  const validScore=(v:unknown):v is number=>typeof v==='number' && Number.isFinite(v) && v>=0 && v<=100;
  for(const value of values){
    if(!value || typeof value!=='object') continue;
    const x=value as Record<string,unknown>, code=clean(x.code,100).toLowerCase(), row=byCode.get(code);
    if(!row || seen.has(code) || typeof x.same_type!=='boolean' || !validScore(x.name_score)) continue;
    const imageScore=row.image_url && validScore(x.image_score) ? x.image_score : null;
    let confidence=imageScore===null ? Math.min(50,Math.round(x.name_score*0.5)) : Math.round(imageScore*0.7+x.name_score*0.3);
    if(imageScore!==null && imageScore<70) confidence=Math.min(confidence,69);
    if(!x.same_type) confidence=Math.min(confidence,OTHER_TYPE_CAP);
    const screeningScore=confidence;
    if(!verified) confidence=Math.min(confidence,69);
    const reason=(imageScore===null?'Chưa kiểm chứng bằng ảnh. ': '')+clean(x.reason,200);
    const match=toMatches([{code:row.code,confidence,reason}], [row],via)[0];
    if(match){out.push({...match,imageScore:verified?imageScore:null,nameScore:x.name_score,...(!verified?{screeningScore}: {})});seen.add(code);}
  }
  return out.sort((a,b)=>b.confidence-a.confidence);
}
