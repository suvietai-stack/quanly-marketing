import { describe, expect, it } from 'vitest';
import {
  clampConfidence, isScanPhoto, mergeMatches, needsWebSearch, parseLook, parseVerdicts, parseWebNames,
  pickCandidates, searchTerms, toMatches, type KiotProductRow,
} from './match';

const row = (code: string, img = true): KiotProductRow => ({
  kiot_id: code.length, code, name: 'Bình ' + code, category_tree: 'Đồ thờ>>Choé', attributes: [],
  base_price: 700000, on_hand: 2, image_url: img ? `https://cdn2-retail-images.kiotviet.vn/${code}.jpg` : null,
});

describe('Kiot AI matching', () => {
  it('reads the photo description even inside code fences', () => {
    const look = parseLook('```json\n{"category":"Choé","names":["Choé sen rạn"],"keywords":["men rạn","vẽ vàng"],"description":"Choé men rạn"}\n```');
    expect(look?.names).toEqual(['Choé sen rạn']);
    expect(look?.keywords).toContain('vẽ vàng');
    expect(parseLook('không phải json')).toBeNull();
  });

  it('only accepts codes the AI was shown and never invents products', () => {
    const allowed = new Set(['1028-chs12v', 'a2']);
    const v = parseVerdicts('{"matches":[{"code":"FAKE-1","confidence":99},{"code":"1028-CHS12V","confidence":"91","reason":"Cùng dáng"},{"code":"A2","confidence":140},{"code":"a2","confidence":5}]}', allowed);
    expect(v.map(x => x.code)).toEqual(['A2', '1028-CHS12V']);
    expect(v[0].confidence).toBe(100);
  });

  it('turns verdicts into real KiotViet rows with price and stock', () => {
    const rows = [row('1028-CHS12V')];
    const m = toMatches([{ code: '1028-chs12v', confidence: 91, reason: 'x' }], rows, 'photo');
    expect(m[0]).toMatchObject({ code: '1028-CHS12V', price: 700000, onHand: 2, category: 'Choé', via: 'photo' });
  });

  it('searches the web only when there is no confident match', () => {
    const rows = [row('A1'), row('B2')];
    expect(needsWebSearch([])).toBe(true);
    expect(needsWebSearch(toMatches([{ code: 'A1', confidence: 69, reason: '' }], rows, 'photo'))).toBe(true);
    expect(needsWebSearch(toMatches([{ code: 'A1', confidence: 70, reason: '' }], rows, 'photo'))).toBe(false);
  });

  it('merges photo and web rounds keeping the best score per code', () => {
    const rows = [row('A1'), row('B2')];
    const a = toMatches([{ code: 'A1', confidence: 50, reason: '' }], rows, 'photo');
    const b = toMatches([{ code: 'A1', confidence: 80, reason: '' }, { code: 'B2', confidence: 60, reason: '' }], rows, 'web');
    const m = mergeMatches(a, b);
    expect(m.map(x => [x.code, x.confidence, x.via])).toEqual([['A1', 80, 'web'], ['B2', 60, 'web']]);
  });

  it('prefers candidates that have a KiotViet photo and skips ones already compared', () => {
    const picked = pickCandidates([row('N1', false), row('P1'), row('P2')], 2, new Set(['p2']));
    expect(picked.map(r => r.code)).toEqual(['P1', 'N1']);
  });

  it('builds de-duplicated search terms and web names', () => {
    expect(searchTerms(['Choé sen', 'choé sen'], ['men rạn', 'x'])).toEqual(['Choé sen', 'men rạn']);
    expect(parseWebNames('{"names":["Bình hút lộc"],"keywords":["men lam"]}')).toEqual(['Bình hút lộc', 'men lam']);
    expect(clampConfidence('abc')).toBe(0);
  });

  it('accepts only small image data URLs from the phone', () => {
    expect(isScanPhoto('data:image/jpeg;base64,AAAA')).toBe(true);
    expect(isScanPhoto('https://example.com/a.jpg')).toBe(false);
    expect(isScanPhoto('data:image/svg+xml;base64,AAAA')).toBe(false);
  });
});

describe('Kiot AI web references', () => {
  it('keeps at most three https references with real names', async () => {
    const { parseWebRefs } = await import('./match');
    const refs = parseWebRefs(JSON.stringify({ refs: [
      { name: 'Bình hút lộc men lam', url: 'https://a.vn/p', image_url: 'https://a.vn/i.jpg' },
      { name: 'bình hút lộc men lam', url: 'https://b.vn' },
      { name: 'Lọ lục bình', url: 'http://insecure.vn', image_url: 'javascript:alert(1)' },
      { name: 'Choé', url: 'https://c.vn' },
      { name: 'Hũ gạo', url: 'https://d.vn' },
    ] }));
    expect(refs.map(r => r.name)).toEqual(['Bình hút lộc men lam', 'Lọ lục bình', 'Choé']);
    expect(refs[1]).toMatchObject({ url: null, imageUrl: null });
  });
});

describe('Kiot AI product type first', () => {
  it('keeps only known product types and maps tea cups to cup words, not vases', async () => {
    const { parseLook, typeWords } = await import('./match');
    expect(parseLook('{"type":"chen","names":["Chén trà"]}')?.type).toBe('chen');
    expect(parseLook('{"type":"không rõ","names":["Chén trà"]}')?.type).toBe('khac');
    expect(typeWords('chen')).toContain('chén');
    expect(typeWords('chen')).not.toContain('bình');
    expect(typeWords('khac')).toEqual([]);
  });
});

describe('Kiot AI visual fingerprint', () => {
  it('describes shape so tea cups and vases land far apart', async () => {
    const { parseLook, fingerprint } = await import('./match');
    const look = parseLook('{"type":"chen","shape":{"spout":false,"lid":false,"handle":false,"height_vs_width":"thấp rộng","size":"nhỏ cầm tay"},"category":"Chén trà","keywords":["men lam"],"description":"Chén nhỏ"}')!;
    const f = fingerprint(look);
    expect(f).toContain('chén/tách/ly uống trà');
    expect(f).toContain('không quai');
    expect(f).toContain('nhỏ cầm tay');
  });
  it('sends both visual neighbours and name matches to the judge without duplicates', async () => {
    const { unionCandidates } = await import('./match');
    const r = (code: string, img = true) => ({ kiot_id: 1, code, name: code, category_tree: null, attributes: [], base_price: null, on_hand: null, image_url: img ? 'https://x/' + code : null });
    const out = unionCandidates([r('V1'), r('V2'), r('V3'), r('N1')], [r('n1'), r('N2')], 5);
    expect(out.map(x => x.code)).toEqual(['V1', 'V2', 'n1', 'V3', 'N2']);
  });
});

describe('Kiot AI image-only re-check', () => {
  it('lets the real image match overtake a pass-1 name guess', async () => {
    const { applyVerdicts, toMatches } = await import('./match');
    const rows = [row('ALQC'), row('ATT'), row('ALTL'), row('NOIMG', false), row('LATE')];
    const pass1 = toMatches([
      { code: 'ALQC', confidence: 95, reason: '' }, { code: 'ALTL', confidence: 85, reason: '' },
      { code: 'LATE', confidence: 80, reason: '' }, { code: 'ATT', confidence: 60, reason: '' },
      { code: 'NOIMG', confidence: 55, reason: '' },
    ], rows, 'photo');
    const checked = new Set(['alqc', 'altl', 'att']);
    const out = applyVerdicts(pass1, [
      { code: 'ATT', confidence: 92, reason: 'cùng núm nắp, vòi' }, { code: 'ALQC', confidence: 45, reason: 'thân quả chuông' },
    ], checked);
    expect(out.map(m => [m.code, m.confidence])).toEqual([['ATT', 92], ['NOIMG', 55], ['LATE', 50], ['ALQC', 45], ['ALTL', 20]]);
  });
  it('keeps pass-1 scores when the re-check returns nothing', async () => {
    const { applyVerdicts, toMatches } = await import('./match');
    const pass1 = toMatches([{ code: 'A', confidence: 80, reason: '' }], [row('A')], 'photo');
    expect(applyVerdicts(pass1, [], new Set(['a']))).toEqual(pass1);
  });
});

describe('Kiot AI factor score', () => {
  it('adds weighted factors instead of trusting one AI number', async () => {
    const { parseFactorVerdicts } = await import('./match');
    const raw = JSON.stringify({ matches: [
      { code: 'ATT', same_type: true, body: 9, parts: 8, color: 9, pattern: 10, size: 7, confidence: 10, note: 'cùng núm nắp' },
      { code: 'ALQC', same_type: true, body: 3, parts: 6, color: 9, pattern: 10, size: 8, confidence: 95 },
      { code: 'LO1', same_type: false, body: 9, parts: 9, color: 9, pattern: 9, size: 9 },
      { code: 'HALF', same_type: true, body: 9 },
      { code: 'GHOST', same_type: true, body: 9, parts: 9, color: 9, pattern: 9, size: 9 },
    ] });
    const out = parseFactorVerdicts(raw, new Set(['att', 'alqc', 'lo1', 'half']));
    expect(out.map(v => [v.code, v.confidence])).toEqual([['ATT', 87], ['ALQC', 65], ['LO1', 10]]);
    expect(out[0].reason).toBe('Dáng thân 9/10 · Nắp/vòi/quai/miệng 8/10 · Màu đất/men 9/10 · Hoa văn 10/10 · Kích cỡ 7/10. cùng núm nắp');
    expect(out[2].reason.startsWith('Khác loại món')).toBe(true);
  });
});

describe('Kiot AI image screening', () => {
  it('keeps only shown codes and interleaves each round', async () => {
    const { parseCodes, interleavePicks } = await import('./match');
    expect(parseCodes('{"codes":["A","x","B","a","C"]}', new Set(['a', 'b', 'c']), 2)).toEqual(['A', 'B']);
    expect(interleavePicks([['A', 'B'], ['C'], ['D', 'E', 'F']], 5)).toEqual(['A', 'C', 'D', 'B', 'E']);
  });
});

describe('web-first hybrid Kiot matching',()=>{
  it('deduplicates independent domains and only takes provider-supplied URLs',async()=>{
    const {googleWebEvidence,responseWebEvidence}=await import('./match');
    expect(googleWebEvidence({responses:[{webDetection:{pagesWithMatchingImages:[{url:'https://a.vn/1',pageTitle:'Ấm tử sa'},{url:'https://www.a.vn/2',pageTitle:'Ấm khác'},{url:'https://b.vn/1',pageTitle:'Ấm dáng chuông'}]}}]}).refs.map(x=>x.name)).toEqual(['Ấm tử sa','Ấm dáng chuông']);
    expect(responseWebEvidence({output:[{content:[{annotations:[{type:'url_citation',url:'https://c.vn/a',title:'Ấm đất'}]}]}]})).toHaveLength(1);
    expect(responseWebEvidence({output_text:'https://fake.vn'})).toEqual([]);
  });
  it('includes name-only candidates and removes duplicates across pools',async()=>{
    const {hybridCandidates}=await import('./match');
    expect(hybridCandidates([[row('A',false),row('B')],[row('a'),row('C')]],4).map(x=>x.code)).toEqual(['A','B','C']);
  });
  it('uses two scores, caps unverified or different products, and rejects fake codes',async()=>{
    const {hybridVerdicts}=await import('./match');
    const rows=[row('A'),row('B',false),row('C'),row('D')];
    const raw=JSON.stringify({matches:[
      {code:'A',same_type:true,image_score:90,name_score:80},
      {code:'B',same_type:true,image_score:100,name_score:100},
      {code:'C',same_type:false,image_score:100,name_score:100},
      {code:'D',same_type:true,image_score:40,name_score:100},
      {code:'FAKE',same_type:true,image_score:100,name_score:100}
    ]});
    expect(hybridVerdicts(raw,rows,'web',true).map(x=>[x.code,x.confidence])).toEqual([['A',87],['D',58],['B',50],['C',10]]);
    expect(hybridVerdicts(raw,rows,'web',false)[0].confidence).toBeLessThan(70);
    expect(hybridVerdicts('invalid',rows,'web',true)).toEqual([]);
  });
});
