import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertCircle, Camera, ChevronRight, ImagePlus, ScanLine, Sparkles, Warehouse, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { KIOT_AI_DEMO_MATCHES, confidenceBand, confidenceLabel, isPreviewImage, type KiotAiCandidate, type KiotAiPhase } from '@/lib/kiotAi/contract';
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

function MatchCard({ candidate, index, onOpen }: { candidate: KiotAiCandidate; index: number; onOpen: () => void }) {
  const score = candidate.confidence;
  const strong = confidenceBand(score) === 'strong';
  return <button type="button" onClick={onOpen}
    className="flex min-h-[96px] w-full items-center gap-3 rounded-xl border bg-card p-2.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary">
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
      <SampleVase small />
    </div>
    <div className="min-w-0 flex-1">
      {index === 0 && <p className="mb-1 text-xs font-medium text-primary">Gợi ý đầu tiên</p>}
      <p className="text-sm font-semibold leading-snug">{candidate.name}</p>
      <p className="mt-1 text-xs text-muted-foreground">{candidate.category} · Chưa có mã</p>
      <p className="mt-1 text-xs text-muted-foreground">{confidenceLabel(score)}</p>
    </div>
    <div className="flex shrink-0 items-center gap-1">
      <span className={cn('text-lg font-semibold tabular-nums', strong ? 'text-emerald-700 dark:text-emerald-400' : 'text-foreground')}>{score == null ? '—' : score + '%'}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </div>
  </button>;
}

/**
 * Mobile first: local capture / scan animation / clearly labeled demo results.
 * No photo or match data is sent to a server until the actual Kiot integration exists.
 */
export function KiotAiPage() {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [phase, setPhase] = useState<KiotAiPhase>('idle');
  const [demoMode, setDemoMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<KiotAiCandidate | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
  }, []);

  const clearScan = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };
  const onPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0];
    event.target.value = '';
    if (!photo) return;
    if (!isPreviewImage(photo)) {
      setError(`Chỉ hỗ trợ JPG, PNG hoặc WebP, tối đa ${MB} MB. Với ảnh HEIC, hãy chọn chụp lại bằng camera hoặc chuyển sang JPG.`);
      return;
    }
    clearScan();
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const url = URL.createObjectURL(photo);
    objectUrlRef.current = url;
    setPreview(url);
    setPhotoName(photo.name);
    setSelected(null);
    setError(null);
    setDemoMode(false);
    setPhase('ready');
  };

  const beginScan = (demo: boolean) => {
    clearScan();
    setSelected(null);
    setError(null);
    setDemoMode(demo);
    setPhase('scanning');
    timerRef.current = setTimeout(() => {
      setPhase(demo ? 'demo-results' : 'not-connected');
      timerRef.current = null;
    }, 2200);
  };

  const reset = () => {
    clearScan();
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setPreview(null);
    setPhotoName('');
    setPhase('idle');
    setDemoMode(false);
    setError(null);
    setSelected(null);
  };

  const scanned = phase === 'scanning';
  const showsImage = !!preview && !demoMode;
  const resultReady = phase === 'demo-results';
  return <div className="kiot-ai mx-auto w-full max-w-2xl space-y-4 pb-8 sm:space-y-5">
    <header className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight">Kiot AI</h2>
        <p className="mt-1 text-sm text-muted-foreground">Tìm mã hàng qua ảnh sản phẩm</p>
      </div>
      <span className="mt-1 inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
        <span className="h-2 w-2 rounded-full bg-amber-500" /> Chưa kết nối
      </span>
    </header>

    <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
      aria-label="Chụp ảnh sản phẩm bằng camera" onChange={onPhoto} />
    <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
      aria-label="Chọn ảnh sản phẩm từ thư viện" onChange={onPhoto} />

    {!resultReady && <section className="space-y-3">
      <div className={cn('kiot-ai-viewfinder relative flex aspect-[4/3] max-h-[380px] w-full items-center justify-center overflow-hidden rounded-2xl border bg-muted sm:aspect-[16/10]', (showsImage || demoMode) && 'bg-slate-950')}>
        {showsImage ? <img src={preview} alt="Ảnh sản phẩm đã chọn" className="absolute inset-0 h-full w-full object-contain" />
          : demoMode ? <SampleVase /> : <button type="button" disabled={scanned} onClick={() => cameraRef.current?.click()}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-10 text-center focus-visible:outline-2 focus-visible:outline-primary">
              <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-background text-primary shadow-sm">
                <Camera className="h-8 w-8" strokeWidth={1.6} />
              </div>
              <p className="text-base font-semibold">Chụp sản phẩm</p>
              <p className="text-xs text-muted-foreground">Đặt sản phẩm vào giữa khung ảnh</p>
            </button>}
        {['left-5 top-5 border-l-2 border-t-2', 'right-5 top-5 border-r-2 border-t-2', 'bottom-5 left-5 border-b-2 border-l-2', 'bottom-5 right-5 border-b-2 border-r-2'].map(corner =>
          <span key={corner} aria-hidden="true" className={cn('kiot-ai-corner', corner, !showsImage && !demoMode && '!border-primary/50')} />)}
        {showsImage && !scanned && <button type="button" onClick={reset} aria-label="Bỏ ảnh" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white">
          <X className="h-5 w-5" />
        </button>}
        {scanned && <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="kiot-ai-scan-line" /><div className="kiot-ai-scan-glow" />
        </div>}
        {scanned && <div role="status" className="absolute bottom-4 z-10 flex items-center gap-2 rounded-full bg-slate-950/85 px-4 py-2 text-xs font-medium text-white">
          <span className="kiot-ai-pulse-dot" /> Đang mô phỏng quét ảnh
        </div>}
      </div>

      {showsImage && <p className="truncate px-1 text-xs text-muted-foreground">{photoName || 'Ảnh sản phẩm'}</p>}
      {phase === 'idle' && <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button type="button" className="h-14 rounded-xl text-base" onClick={() => cameraRef.current?.click()}>
          <Camera className="mr-2 h-5 w-5" /> Chụp ảnh
        </Button>
        <Button type="button" variant="outline" className="h-14 rounded-xl px-4" onClick={() => galleryRef.current?.click()}>
          <ImagePlus className="mr-2 h-5 w-5" /> Thư viện
        </Button>
      </div>}
      {phase === 'ready' && <div className="space-y-2">
        <Button type="button" onClick={() => beginScan(false)} className="h-14 w-full rounded-xl text-base">
          <ScanLine className="mr-2 h-5 w-5" /> Quét tìm sản phẩm
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => cameraRef.current?.click()}><Camera className="mr-2 h-4 w-4" /> Chụp lại</Button>
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => galleryRef.current?.click()}><ImagePlus className="mr-2 h-4 w-4" /> Đổi ảnh</Button>
        </div>
      </div>}
      {scanned && <p className="text-center text-xs text-muted-foreground">Hiệu ứng thử nghiệm · Chưa đối chiếu bằng AI thật.</p>}
      {error && <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 p-3 text-sm text-destructive">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{error}</p>
      </div>}
      {phase === 'idle' && <p className="px-1 text-center text-xs leading-relaxed text-muted-foreground">Chụp rõ hình dáng, hoa văn và đủ ánh sáng.</p>}
      {phase === 'not-connected' && <div role="status" className="space-y-3 rounded-xl border bg-card p-4">
        <p className="flex items-center gap-2 text-sm font-semibold"><Warehouse className="h-4 w-4 text-muted-foreground" /> Chưa có kết quả thật</p>
        <p className="text-sm text-muted-foreground">KiotViet và AI đối chiếu chưa được kết nối.</p>
        <Button variant="outline" className="h-11 w-full rounded-xl" onClick={reset}>Chụp sản phẩm khác</Button>
      </div>}
      {(phase === 'idle' || phase === 'not-connected') && <div className="flex justify-center">
        <Button type="button" variant="ghost" className="h-11 text-sm text-muted-foreground" onClick={() => beginScan(true)}>
          <Sparkles className="mr-2 h-4 w-4" /> Xem kết quả mẫu <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>}
    </section>}

    {resultReady && <section aria-live="polite" className="space-y-3">
      <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted"><SampleVase small /></div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Ảnh mẫu · Bình men lam</p>
          <p className="mt-1 text-xs text-muted-foreground">3 gợi ý minh họa, không phải kết quả AI thật.</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 pt-2">
        <h3 className="text-base font-semibold">Sản phẩm tương tự</h3>
        <span className="text-xs text-muted-foreground">Điểm mẫu</span>
      </div>
      <div className="space-y-2">
        {KIOT_AI_DEMO_MATCHES.map((candidate, index) => <MatchCard key={candidate.id} candidate={candidate} index={index} onOpen={() => setSelected(candidate)} />)}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">Mã hàng, giá và tồn kho sẽ hiển thị khi kết nối KiotViet. Các điểm phần trăm trên chỉ là dữ liệu minh họa.</p>
      <Button className="h-14 w-full rounded-xl text-base" onClick={reset}><Camera className="mr-2 h-5 w-5" /> Quét sản phẩm khác</Button>
    </section>}

    <Sheet open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
      <SheetContent side="bottom" className="mx-auto max-h-[86dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-6">
        {selected && <div className="space-y-4">
          <SheetHeader className="pr-8 text-left">
            <SheetTitle className="text-lg">{selected.name}</SheetTitle>
            <SheetDescription>Dữ liệu minh họa · Chưa kết nối KiotViet</SheetDescription>
          </SheetHeader>
          <div className="flex h-40 items-center justify-center rounded-xl bg-muted"><SampleVase /></div>
          <dl className="divide-y rounded-xl border px-3 text-sm">
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Điểm mẫu</dt><dd className="font-semibold">{selected.confidence}%</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Mã hàng</dt><dd>Chưa có</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Giá bán</dt><dd>Chưa có</dd></div>
            <div className="flex items-center justify-between gap-3 py-3"><dt className="text-muted-foreground">Tồn kho</dt><dd>Chưa có</dd></div>
          </dl>
          <p className="text-sm leading-relaxed text-muted-foreground">{selected.reason}</p>
          <Button variant="outline" className="h-12 w-full rounded-xl" onClick={() => setSelected(null)}>Đóng</Button>
        </div>}
      </SheetContent>
    </Sheet>
  </div>;
}
