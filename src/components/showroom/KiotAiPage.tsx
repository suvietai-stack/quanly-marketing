import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertCircle, Camera, ChevronRight, Globe, ImagePlus, Package, ScanLine, X } from 'lucide-react';
import { useServerFn } from '@tanstack/react-start';
import { cn } from '@/lib/utils';
import { confidenceBand, confidenceLabel, isPreviewImage } from '@/lib/kiotAi/contract';
import { STRONG_MATCH, WEAK_RESULTS, type KiotAiMatch, type KiotAiScanResult, type WebRef } from '@/lib/kiotAi/match';
import { indexKiotAiVisual, kiotAiVisualStats, scanKiotAi, searchKiotAiByName } from '@/lib/kiotAi/scan.functions';
import './kiotAi.css';

const MB = 12;

function SampleVase({ small = false }: { small?: boolean }) {
  const id = useId();
  return <svg viewBox="0 0 200 230" fill="none" role="img" aria-label="Hình minh họa một bình hoa men lam"
    className={cn('drop-shadow-xl', small ? 'h-24 w-20' : 'h-[75%] max-h-64 w-auto max-w-[75%]')}>
    <defs>
      <linearGradient id={id + "-glaze"} x1="36" y1="40" x2="161" y2="188" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fafbff" /><stop offset=".53" stopColor="#d8e5f2" /><stop offset=".82" stopColor="#f9fbff" /><stop offset="1" stopColor="#bac9d9" />
      </linearGradient>
      <linearGradient id={id + "-shadow"} x1="0" y1="0" x2="1" y2="0">
        <stop stopColor="#123e67" stopOpacity=".28"/><stop offset=".5" stopColor="#123e67" stopOpacity="0"/><stop offset="1" stopColor="#123e67" stopOpacity=".13"/>
      </linearGradient>
    </defs>
    <ellipse cx="100" cy="210" rx="61" ry="11" fill="#16395D" fillOpacity=".15" />
    <path d="M82 33v29c0 7-7 14-16 22-18 16-27 37-26 62 2 34 20 56 60 56s58-22 60-56c1-25-8-46-26-62-9-8-16-15-16-22V33" fill={`url(#${id}-glaze)`} stroke="#7894B0" strokeWidth="2.5" />
    <path d="M82 33v29c0 7-7 14-16 22-18 16-27 37-26 62 2 34 20 56 60 56s58-22 60-56c1-25-8-46-26-62-9-8-16-15-16-22V33" fill={`url(#${id}-shadow)`}/>
    <ellipse cx="100" cy="33" rx="18" ry="6" fill="#244F78"/><ellipse cx="100" cy="32" rx="13" ry="3.5" fill="#E2EAF4"/>
    <path d="M49 122c27 13 64 14 102 0M52 159c30 9 64 9 96 0" stroke="#376E9E" strokeWidth="4" strokeOpacity=".7"/>
    <path d="M98 106c-7 6-18 20-15 37 8-4 15-13 17-23 0 15 6 24 16 27 0-16-6-32-18-41Z" fill="#386D9A" fillOpacity=".85"/>
    <path d="M74 135c-17-9-23-18-24-28M126 135c16-9 21-18 23-28" stroke="#376E9E" strokeWidth="3" strokeLinecap="round"/>
    <path d="M88 180c8 4 16 5 25 0M90 46h20" stroke="#376E9E" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}

const money = (v: number | null) => v == null ? 'Chưa có' : v.toLocaleString('vi-VN') + ' đ';
const stock = (v: number | null) => v == null ? 'Chưa có' : v > 0 ? `${v.toLocaleString('vi-VN')} còn` : 'Hết hàng';

/** Shrink the photo on the phone before sending: max 1280px JPEG keeps detail and upload small. */
async function photoDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return canvas.toDataURL('image/jpeg', 0.85);
}

function ProductThumb({ url, small = false }: { url: string | null; small?: boolean }) {
  return url ? <img src={url} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
    : <div className="flex flex-col items-center justify-center gap-1 text-muted-foreground"><Package className="h-6 w-6"/><span className="text-[10px]">Chưa có ảnh</span></div>;
}

function MatchCard({ match, index, onOpen }: { match: KiotAiMatch; index: number; onOpen: () => void }) {
  const strong = confidenceBand(match.confidence) === 'strong';
  return <button type="button" onClick={onOpen}
    className="flex min-h-[96px] w-full items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary">
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
      <ProductThumb url={match.imageUrl} small />
    </div>
    <div className="min-w-0 flex-1">
      {index === 0 && <p className="mb-1 text-xs font-medium text-primary">Khớp nhất</p>}
      <p className="text-sm font-semibold leading-snug">{match.name}</p>
      <p className="mt-1 text-xs text-muted-foreground">{match.code} · {money(match.price)}</p>
      <p className="mt-1 text-xs text-muted-foreground">{stock(match.onHand)}{match.via === 'web' ? ' · tìm qua tên trên web' : match.via === 'name' ? ' · tìm theo tên hàng' : ''}</p>
    </div>
    <div className="flex shrink-0 items-center gap-1">
      <span className={cn('text-lg font-semibold tabular-nums', strong ? 'text-emerald-700 dark:text-emerald-400' : 'text-foreground')}>{match.confidence}%</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </div>
  </button>;
}

type Phase = 'idle' | 'ready' | 'scanning' | 'results';
type VisualStats = { with_image: number; indexed: number; failed: number };

/** Super Admin: lập "dấu vân tay hình ảnh" cho toàn bộ ảnh KiotViet để quét so được bằng ảnh. */
function VisualIndexCard() {
  const statsFn = useServerFn(kiotAiVisualStats);
  const indexFn = useServerFn(indexKiotAiVisual);
  const [stats, setStats] = useState<VisualStats | null>(null);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const stop = useRef(false);
  useEffect(() => { statsFn().then(v => setStats(v as VisualStats)).catch(() => undefined); return () => { stop.current = true; }; }, [statsFn]);
  const run = async () => {
    stop.current = false;
    setRunning(true);
    setMsg(null);
    try {
      for (let round = 0; round < 400 && !stop.current; round++) {
        const r = await indexFn() as { processed: number; remaining: boolean; stats: VisualStats | null };
        if (r.stats) setStats(r.stats);
        if (!r.remaining || r.processed === 0) break;
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Lập chỉ mục bị dừng.');
    } finally { setRunning(false); }
  };
  if (!stats) return null;
  const done = stats.indexed >= stats.with_image;
  return <div className="space-y-2 rounded-xl border bg-card p-3 text-sm">
    <p className="font-semibold">Chỉ mục ảnh KiotViet: {stats.indexed.toLocaleString('vi-VN')}/{stats.with_image.toLocaleString('vi-VN')}</p>
    <p className="text-xs text-muted-foreground">AI xem từng ảnh sản phẩm một lần để khi quét, Kiot AI tìm được ảnh giống nhất trong toàn bộ kho.{stats.failed ? ` ${stats.failed} ảnh lỗi sẽ thử lại sau.` : ''}</p>
    {msg && <p role="alert" className="text-xs text-destructive">{msg}</p>}
    {!done && (running
      ? <Button variant="outline" className="h-10 w-full" onClick={() => { stop.current = true; }}>Đang lập chỉ mục… bấm để tạm dừng (giữ trang mở)</Button>
      : <Button variant="outline" className="h-10 w-full" onClick={run}>Lập chỉ mục ảnh</Button>)}
  </div>;
}
type ByName = { name: string; loading: boolean; matches: KiotAiMatch[]; error: string | null };

function WebRefCard({ item, active, onPick }: { item: WebRef; active: boolean; onPick: () => void }) {
  const [broken, setBroken] = useState(false);
  return <div className={cn('flex items-center gap-3 rounded-xl border bg-card p-2.5', active && 'border-primary')}>
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
      {item.imageUrl && !broken ? <img src={item.imageUrl} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-cover" />
        : <Globe className="h-6 w-6 text-muted-foreground" />}
    </div>
    <div className="min-w-0 flex-1">
      <button type="button" onClick={onPick} className="text-left text-sm font-semibold leading-snug text-primary underline-offset-2 hover:underline">
        {item.name}
      </button>
      <p className="mt-1 text-xs text-muted-foreground">Bấm tên để tra lại KiotViet theo tên này</p>
      {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate text-xs text-muted-foreground underline">{new URL(item.url).hostname}</a>}
    </div>
  </div>;
}

/**
 * Mobile first: chụp ảnh → AI đọc ảnh → tra hàng KiotViet trên Base → AI so ảnh từng mã;
 * không đủ chắc thì AI tìm tên gọi trên web rồi tra lại. Kết quả là mã KiotViet thật kèm % khớp.
 */
export function KiotAiPage({ isAdmin = false }: { isAdmin?: boolean }) {
  const scan = useServerFn(scanKiotAi);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const fileRef = useRef<File | null>(null);
  const photoRef = useRef<string | null>(null);
  const byNameFn = useServerFn(searchKiotAiByName);
  const [byName, setByName] = useState<ByName | null>(null);
  const runRef = useRef(0);
  const [preview, setPreview] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [step, setStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<KiotAiScanResult | null>(null);
  const [selected, setSelected] = useState<KiotAiMatch | null>(null);

  useEffect(() => () => { if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current); }, []);

  const onPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0];
    event.target.value = '';
    if (!photo) return;
    if (!isPreviewImage(photo)) {
      setError(`Chỉ hỗ trợ JPG, PNG hoặc WebP, tối đa ${MB} MB. Với ảnh HEIC, hãy chọn chụp lại bằng camera hoặc chuyển sang JPG.`);
      return;
    }
    runRef.current++;
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(photo);
    objectUrlRef.current = url;
    fileRef.current = photo;
    setPreview(url);
    setSelected(null);
    setResult(null);
    setError(null);
    setPhase('ready');
  };

  const beginScan = async () => {
    const file = fileRef.current;
    if (!file) return;
    const run = ++runRef.current;
    setByName(null);
    setSelected(null);
    setError(null);
    setPhase('scanning');
    setStep('AI đang tìm tên gọi trên web và đối chiếu KiotViet…');
    const slow = setTimeout(() => { if (runRef.current === run) setStep('Đang đối chiếu tên và ảnh các mã KiotViet…'); }, 15000);
    try {
      const photo = await photoDataUrl(file);
      photoRef.current = photo;
      const data = await scan({ data: { photo } }) as KiotAiScanResult;
      if (runRef.current !== run) return;
      setResult(data);
      setPhase('results');
    } catch (e) {
      if (runRef.current !== run) return;
      setError(e instanceof Error ? e.message : 'Quét chưa thành công. Bạn thử lại nhé.');
      setPhase('ready');
    } finally { clearTimeout(slow); }
  };

  const lookupName = async (name: string) => {
    const photo = photoRef.current;
    if (!photo) return;
    const run = runRef.current;
    setByName({ name, loading: true, matches: [], error: null });
    try {
      const matches = await byNameFn({ data: { photo, name } }) as KiotAiMatch[];
      if (runRef.current === run) setByName({ name, loading: false, matches, error: null });
    } catch (e) {
      if (runRef.current === run) setByName({ name, loading: false, matches: [], error: e instanceof Error ? e.message : 'Tra lại chưa thành công.' });
    }
  };

  const reset = () => {
    runRef.current++;
    photoRef.current = null;
    setByName(null);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    fileRef.current = null;
    setPreview(null);
    setPhase('idle');
    setError(null);
    setResult(null);
    setSelected(null);
  };

  const scanned = phase === 'scanning';
  const best = result?.matches[0];
  const weak = !best || best.confidence < STRONG_MATCH;
  const shown = result ? (weak ? result.matches.slice(0, WEAK_RESULTS) : result.matches) : [];
  return <div className="kiot-ai mx-auto w-full max-w-2xl space-y-4 pb-8 sm:space-y-5">
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight">Kiot AI</h2>
        <p className="mt-1 text-sm text-muted-foreground">Tìm mã hàng KiotViet qua ảnh sản phẩm</p>
      </div>
      <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-emerald-500" /> Dữ liệu KiotViet
      </span>
    </header>

    <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
      aria-label="Chụp ảnh sản phẩm bằng camera" onChange={onPhoto} />
    <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
      aria-label="Chọn ảnh sản phẩm từ thư viện" onChange={onPhoto} />

    {phase !== 'results' && <section className="space-y-3">
      <div className={cn('kiot-ai-viewfinder relative flex aspect-[4/3] max-h-[380px] w-full items-center justify-center overflow-hidden rounded-2xl border bg-muted sm:aspect-[16/10]', preview && 'bg-slate-950')}>
        {preview ? <img src={preview} alt="Ảnh sản phẩm đã chọn" className="absolute inset-0 h-full w-full object-contain" />
          : <button type="button" onClick={() => cameraRef.current?.click()}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-10 text-center focus-visible:outline-2 focus-visible:outline-primary">
              <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                <Camera className="h-8 w-8" strokeWidth={1.6} />
              </div>
              <p className="text-base font-semibold">Chụp sản phẩm</p>
              <p className="text-xs text-muted-foreground">Đặt sản phẩm vào giữa khung ảnh</p>
            </button>}
        {['left-5 top-5 border-l-2 border-t-2', 'right-5 top-5 border-r-2 border-t-2', 'bottom-5 left-5 border-b-2 border-l-2', 'bottom-5 right-5 border-b-2 border-r-2'].map(corner =>
          <span key={corner} aria-hidden="true" className={cn('kiot-ai-corner', corner, !preview && '!border-primary/50')} />)}
        {preview && !scanned && <button type="button" onClick={reset} aria-label="Bỏ ảnh" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white">
          <X className="h-5 w-5" />
        </button>}
        {scanned && <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="kiot-ai-scan-line" /><div className="kiot-ai-scan-glow" />
        </div>}
        {scanned && <div role="status" className="absolute bottom-4 z-10 mx-4 flex items-center gap-2 rounded-full bg-slate-950/85 px-4 py-2 text-xs font-medium text-white">
          <span className="kiot-ai-pulse-dot" /> {step}
        </div>}
      </div>

      {phase === 'idle' && <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button type="button" className="h-14 rounded-xl text-base" onClick={() => cameraRef.current?.click()}>
          <Camera className="mr-2 h-5 w-5" /> Chụp ảnh
        </Button>
        <Button type="button" variant="outline" className="h-14 rounded-xl px-4" onClick={() => galleryRef.current?.click()}>
          <ImagePlus className="mr-2 h-5 w-5" /> Thư viện
        </Button>
      </div>}
      {phase === 'ready' && <div className="space-y-2">
        <Button type="button" onClick={beginScan} className="h-14 w-full rounded-xl text-base">
          <ScanLine className="mr-2 h-5 w-5" /> Quét tìm sản phẩm
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => cameraRef.current?.click()}><Camera className="mr-2 h-4 w-4" /> Chụp lại</Button>
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => galleryRef.current?.click()}><ImagePlus className="mr-2 h-4 w-4" /> Đổi ảnh</Button>
        </div>
      </div>}
      {scanned && <p className="text-center text-xs text-muted-foreground">Đang tìm nguồn tham chiếu và so khớp sản phẩm.</p>}
      {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{error}</p>
      </div>}
      {phase === 'idle' && <p className="px-1 text-center text-xs leading-relaxed text-muted-foreground">Chụp rõ hình dáng, hoa văn và đủ ánh sáng.</p>}
      {phase === 'idle' && isAdmin && <VisualIndexCard />}
    </section>}

    {phase === 'results' && result && <section aria-live="polite" className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
          {preview && <img src={preview} alt="Ảnh đã quét" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{result.look.names[0] || result.look.category || 'Ảnh đã quét'}</p>
          <p className="mt-1 text-xs text-muted-foreground">{result.look.description || 'AI đã xem ảnh và so với hàng KiotViet.'}</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 pt-2">
        <h3 className="text-base font-semibold">{weak ? 'Mã KiotViet gần nhất' : 'Mã KiotViet tương tự'}</h3>
        <span className="text-xs text-muted-foreground">% khớp</span>
      </div>
      {shown.length ? <div className="space-y-2">
        {shown.map((m, i) => <MatchCard key={m.code} match={m} index={i} onOpen={() => setSelected(m)} />)}
      </div> : <div role="status" className="space-y-1 rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 text-sm font-semibold"><Package className="h-4 w-4 text-muted-foreground" /> Không tìm thấy mã phù hợp</p>
        <p className="text-sm text-muted-foreground">Đã so {result.searched} mã KiotViet. Thử chụp rõ hơn, đủ sáng, chụp thẳng sản phẩm.</p>
      </div>}
      {best && weak && <p className="text-xs leading-relaxed text-muted-foreground">Độ khớp còn thấp: hãy đối chiếu ảnh và mã trước khi báo khách.</p>}
      {result.partial && <p className="text-xs text-amber-700 dark:text-amber-400">Một phần ảnh chưa kiểm chứng được. Hãy đối chiếu mã trước khi sử dụng.</p>}
      {result.webRefs.length > 0 && <div className="space-y-2 pt-2">
        <h3 className="flex items-center gap-2 text-base font-semibold"><Globe className="h-4 w-4 text-muted-foreground" /> Tham khảo trên mạng · {result.webSourceCount ?? result.webRefs.length} nguồn</h3>
        <p className="text-xs text-muted-foreground">{result.webSource === 'google' ? 'Google Vision · nguồn ảnh tương đồng (có thể bổ sung tìm kiếm web)' : 'OpenAI tìm kiếm web theo mô tả ảnh'}{result.webNames.length ? ' · '+result.webNames.slice(0,5).join(' · ') : ''}</p>
        {result.webRefs.map(r => <WebRefCard key={r.url ?? r.name} item={r} active={byName?.name === r.name} onPick={() => lookupName(r.name)} />)}
      </div>}
      {byName && <div className="space-y-2 pt-1" aria-live="polite">
        <h3 className="text-sm font-semibold">Tra KiotViet theo tên “{byName.name}”</h3>
        {byName.loading ? <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground"><span className="kiot-ai-pulse-dot" /> AI đang tra lại và so ảnh…</p>
          : byName.error ? <p role="alert" className="text-sm text-destructive">{byName.error}</p>
          : byName.matches.length ? byName.matches.slice(0, WEAK_RESULTS).map((m, i) => <MatchCard key={m.code} match={m} index={i} onOpen={() => setSelected(m)} />)
          : <p className="text-sm text-muted-foreground">Không có mã KiotViet nào hợp với tên này.</p>}
      </div>}
      <Button className="h-14 w-full rounded-xl text-base" onClick={reset}><Camera className="mr-2 h-5 w-5" /> Quét sản phẩm khác</Button>
    </section>}

    <Sheet open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
      <SheetContent side="bottom" className="mx-auto max-h-[86dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-6">
        {selected && <div className="space-y-4">
          <SheetHeader className="pr-8 text-left">
            <SheetTitle className="text-lg">{selected.name}</SheetTitle>
            <SheetDescription>{confidenceLabel(selected.confidence)} · {selected.via === 'web' ? 'tìm qua tên gọi trên web' : selected.via === 'name' ? 'tìm theo tên hàng, rồi so ảnh' : 'so trực tiếp bằng ảnh'}</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-muted">{preview && <img src={preview} alt="Ảnh khách chụp" className="h-full w-full object-cover" />}</div>
            <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-muted"><ProductThumb url={selected.imageUrl} /></div>
          </div>
          <dl className="divide-y rounded-xl border px-3 text-sm">
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Độ khớp</dt><dd className="font-semibold">{selected.confidence}%</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Mã hàng</dt><dd className="font-mono">{selected.code}</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Nhóm</dt><dd className="text-right">{selected.category || 'Chưa có'}</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Giá bán</dt><dd>{money(selected.price)}</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Tồn kho</dt><dd>{stock(selected.onHand)}</dd></div>
          </dl>
          {selected.nameScore != null && <div className="grid grid-cols-2 gap-2 text-xs"><div className="rounded-lg border p-2">Tên: {selected.nameScore}%</div><div className="rounded-lg border p-2">Ảnh: {selected.imageScore == null ? 'Chưa kiểm chứng' : selected.imageScore+'%'}</div></div>}
          {selected.reason && <p className="text-sm leading-relaxed text-muted-foreground">{selected.reason}</p>}
          <p className="text-xs text-muted-foreground">Giá và tồn kho theo lần đồng bộ KiotViet gần nhất.</p>
          <Button variant="outline" className="h-12 w-full rounded-xl" onClick={() => setSelected(null)}>Đóng</Button>
        </div>}
      </SheetContent>
    </Sheet>
  </div>;
}
