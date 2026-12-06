import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle,
} from '@/components/ui/sheet';
import {
  AlertCircle, ArrowLeft, ArrowRight, Camera, CheckCircle2,
  ImagePlus, Info, PackageSearch, ScanLine, SearchCheck, ShieldCheck,
  Smartphone, Sparkles, Warehouse, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  KIOT_AI_DEMO_MATCHES, confidenceBand, confidenceLabel, isPreviewImage,
  mayConfirmRealProduct, type KiotAiCandidate, type KiotAiPhase,
} from '@/lib/kiotAi/contract';
import './kiotAi.css';

const MB = 12;
const scanHint = 'Chụp chính diện, rõ hoa văn và đủ ánh sáng. Nếu mẫu gần giống nhau, hãy chụp thêm tem hoặc đáy sản phẩm.';

function SampleVase({ small = false }: { small?: boolean }) {
  return <svg viewBox="0 0 200 230" fill="none" role="img" aria-label="Hình minh họa một bình hoa men lam"
    className={cn('drop-shadow-xl', small ? 'h-24 w-20' : 'h-[75%] max-h-64 w-auto max-w-[75%]')}>
    <defs>
      <linearGradient id="kiot-vase-glaze" x1="36" y1="40" x2="161" y2="188" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fafbff" /><stop offset=".53" stopColor="#d8e5f2" /><stop offset=".82" stopColor="#f9fbff" /><stop offset="1" stopColor="#bac9d9" />
      </linearGradient>
      <linearGradient id="kiot-vase-shadow" x1="0" y1="0" x2="1" y2="0">
        <stop stopColor="#123e67" stopOpacity=".28"/><stop offset=".5" stopColor="#123e67" stopOpacity="0"/><stop offset="1" stopColor="#123e67" stopOpacity=".13"/>
      </linearGradient>
    </defs>
    <ellipse cx="100" cy="210" rx="61" ry="11" fill="#16395D" fillOpacity=".15" />
    <path d="M82 33v29c0 7-7 14-16 22-18 16-27 37-26 62 2 34 20 56 60 56s58-22 60-56c1-25-8-46-26-62-9-8-16-15-16-22V33" fill="url(#kiot-vase-glaze)" stroke="#7894B0" strokeWidth="2.5" />
    <path d="M82 33v29c0 7-7 14-16 22-18 16-27 37-26 62 2 34 20 56 60 56s58-22 60-56c1-25-8-46-26-62-9-8-16-15-16-22V33" fill="url(#kiot-vase-shadow)"/>
    <ellipse cx="100" cy="33" rx="18" ry="6" fill="#244F78"/><ellipse cx="100" cy="32" rx="13" ry="3.5" fill="#E2EAF4"/>
    <path d="M49 122c27 13 64 14 102 0M52 159c30 9 64 9 96 0" stroke="#376E9E" strokeWidth="4" strokeOpacity=".7"/>
    <path d="M98 106c-7 6-18 20-15 37 8-4 15-13 17-23 0 15 6 24 16 27 0-16-6-32-18-41Z" fill="#386D9A" fillOpacity=".85"/>
    <path d="M74 135c-17-9-23-18-24-28M126 135c16-9 21-18 23-28" stroke="#376E9E" strokeWidth="3" strokeLinecap="round"/>
    <path d="M88 180c8 4 16 5 25 0M90 46h20" stroke="#376E9E" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}

function MatchingThumbnail({ index }: { index: number }) {
  const palette = [
    'from-blue-50 via-white to-sky-100 dark:from-slate-800 dark:to-sky-950',
    'from-amber-50 via-white to-blue-50 dark:from-slate-800 dark:to-slate-950',
    'from-slate-100 via-white to-indigo-50 dark:from-slate-800 dark:to-indigo-950',
  ][index % 3];
  return <div className={cn('flex h-[104px] w-[92px] shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br sm:h-28 sm:w-28', palette)}
    aria-label="Hình sản phẩm minh họa"><SampleVase small /></div>;
}

function MatchCard({ candidate, index, onOpen }: { candidate: KiotAiCandidate; index: number; onOpen: () => void }) {
  const band = confidenceBand(candidate.confidence);
  const score = candidate.confidence == null ? null : Math.max(0, Math.min(100, candidate.confidence));
  return <button type="button" onClick={onOpen}
    className="group flex w-full items-stretch gap-3 rounded-[22px] border border-border/80 bg-card p-3 text-left shadow-sm transition-colors hover:border-primary/50 hover:bg-accent/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[.99]"
    aria-label={`Xem ${candidate.name}, ${score ?? 'chưa có'} phần trăm tin cậy`}>
    <MatchingThumbnail index={index}/>
    <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
      <p className="line-clamp-2 text-[13px] font-semibold leading-snug sm:text-sm">{candidate.name}</p>
      <p className="text-[11px] text-muted-foreground">{candidate.category} · Mã Kiot chưa có</p>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('text-[11px] font-medium', band === 'strong' ? 'text-emerald-700 dark:text-emerald-400' : band === 'review' ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground')}>{confidenceLabel(score)}</span>
        <span className="text-base font-bold tabular-nums">{score == null ? '—' : `${score}%`}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className={cn('h-full rounded-full', band === 'strong' ? 'bg-emerald-500' : band === 'review' ? 'bg-amber-500' : 'bg-slate-400')}
          style={{ width: `${score ?? 0}%` }} />
      </div>
      <span className="flex items-center gap-1 text-[11px] font-medium text-primary">Xem chi tiết <ArrowRight className="h-3 w-3"/></span>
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
  // The sample scanner always shows the illustration, never implies it matched the user's photo.
  const showsImage = !!preview && !demoMode;
  const resultReady = phase === 'demo-results';
  return <div className="kiot-ai mx-auto w-full max-w-3xl space-y-4 pb-9 sm:space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-primary">SHOWROOM / AI PRODUCT FINDER</p>
        <h2 className="mt-0.5 text-2xl font-bold tracking-tight sm:text-3xl">Kiot <span className="text-primary">AI</span></h2>
        <p className="mt-1 text-sm text-muted-foreground">Chụp sản phẩm · Tìm mẫu tương tự · Tra mã Kiot</p>
      </div>
      <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />Chưa kết nối Kiot
      </Badge>
    </div>

    <div className="relative overflow-hidden rounded-[28px] bg-[#0c1d36] text-white shadow-[0_12px_32px_-16px_rgba(10,29,54,.65)]">
      <div className="pointer-events-none absolute -right-16 -top-24 h-60 w-60 rounded-full bg-blue-400/10 blur-2xl"/>
      <div className="relative flex items-center justify-between gap-4 px-5 pb-2 pt-5 sm:px-7 sm:pt-6">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/25 bg-white/10 px-2.5 py-1 text-[10px] font-medium text-blue-100">
            <Sparkles className="h-3 w-3"/> TÌM HÀNG BẰNG HÌNH ẢNH
          </span>
          <p className="text-lg font-semibold leading-snug sm:text-xl">Không nhớ tên hay mã hàng?</p>
          <p className="text-xs leading-relaxed text-slate-300">Đưa sản phẩm vào khung ảnh để bắt đầu.</p>
        </div>
        <ScanLine className="h-9 w-9 shrink-0 text-blue-200/80" strokeWidth={1.25} />
      </div>

      <div className="px-4 pb-4 sm:px-7 sm:pb-6">
        <div className={cn(
          'kiot-ai-viewfinder relative mx-auto flex aspect-[4/3] max-h-[340px] w-full items-center justify-center overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-br from-[#142f52] via-[#1c3b61] to-[#0e223f] sm:aspect-[16/9]',
          showsImage && 'bg-slate-950',
        )}>
          {showsImage
            ? <img src={preview} alt="Ảnh sản phẩm nhân viên vừa chọn" className="absolute inset-0 h-full w-full object-contain" />
            : <div className="flex h-full w-full items-center justify-center opacity-95"><SampleVase/></div>}
          <span aria-hidden="true" className="kiot-ai-corner left-4 top-4 border-l-2 border-t-2" />
          <span aria-hidden="true" className="kiot-ai-corner right-4 top-4 border-r-2 border-t-2" />
          <span aria-hidden="true" className="kiot-ai-corner bottom-4 left-4 border-b-2 border-l-2" />
          <span aria-hidden="true" className="kiot-ai-corner bottom-4 right-4 border-b-2 border-r-2" />
          {scanned && <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            <div className="kiot-ai-scan-line" />
            <div className="kiot-ai-scan-glow" />
          </div>}
          {!scanned && !showsImage && <div className="absolute bottom-4 rounded-full bg-black/35 px-3 py-1.5 text-[10px] font-medium text-white/85 backdrop-blur">Ảnh minh họa</div>}
          {scanned && <div className="absolute bottom-5 flex items-center gap-2 rounded-full border border-sky-200/30 bg-slate-950/80 px-3 py-2 text-xs font-medium text-sky-100 backdrop-blur">
            <span className="kiot-ai-pulse-dot"/> Đang quét đặc điểm sản phẩm…
          </div>}
        </div>
        {showsImage && <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-blue-100/80">
          <span className="min-w-0 truncate">{photoName || 'Ảnh sản phẩm'}</span>
          <button type="button" className="shrink-0 rounded-full px-2 py-1 underline underline-offset-2 hover:text-white"
            onClick={reset} disabled={scanned}>Bỏ ảnh</button>
        </div>}
      </div>
    </div>

    <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only"
      aria-label="Chụp ảnh sản phẩm bằng camera" onChange={onPhoto} />
    <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
      aria-label="Chọn ảnh sản phẩm từ thư viện" onChange={onPhoto} />

    <div className="grid grid-cols-2 gap-3">
      <Button type="button" className="h-14 rounded-2xl text-sm shadow-sm" disabled={scanned}
        onClick={() => cameraRef.current?.click()}>
        <Camera className="mr-2 h-[19px] w-[19px]"/> Chụp sản phẩm
      </Button>
      <Button type="button" variant="outline" className="h-14 rounded-2xl border-2 text-sm" disabled={scanned}
        onClick={() => galleryRef.current?.click()}>
        <ImagePlus className="mr-2 h-[19px] w-[19px]"/> Chọn từ máy
      </Button>
    </div>

    {error && <div role="alert" className="flex gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{error}</p>
    </div>}
    <div className="flex items-start gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary"/><p>{scanHint}</p>
    </div>

    {phase === 'ready' && <Button type="button" disabled={scanned} onClick={() => beginScan(false)} className="h-12 w-full rounded-2xl">
      <ScanLine className="mr-2 h-4 w-4"/> Quét tìm sản phẩm
    </Button>}
    {scanned && <div role="status" aria-live="polite" className="space-y-2 rounded-2xl border bg-card p-4">
      <div className="flex items-center justify-between text-sm font-medium"><span>Đang quét ảnh…</span><span className="text-xs text-muted-foreground">Bản xem trước</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="kiot-ai-progress h-full rounded-full bg-primary"/></div>
      <p className="text-xs text-muted-foreground">Đang trình diễn hiệu ứng quét. Chưa có mô hình AI hay danh mục Kiot để đối chiếu.</p>
    </div>}

    {phase === 'not-connected' && <section role="status" aria-live="polite" className="space-y-3 rounded-[22px] border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold"><Warehouse className="h-5 w-5 text-amber-600"/> Chưa thể trả mã sản phẩm thật</div>
      <p className="text-sm leading-relaxed text-muted-foreground">Ảnh đã sẵn sàng, nhưng Base chưa kết nối danh mục KiotViet và công cụ đối chiếu AI. Chưa có kết quả xác thực hay dữ liệu tồn kho.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="h-10 rounded-xl" onClick={() => beginScan(true)}>
          <Sparkles className="mr-2 h-4 w-4"/> Xem mẫu giao diện kết quả
        </Button>
        <Button variant="ghost" className="h-10 rounded-xl" onClick={() => galleryRef.current?.click()}>
          Đổi ảnh
        </Button>
      </div>
    </section>}

    {!scanned && !resultReady && phase !== 'not-connected' && <div className="rounded-[22px] border border-dashed bg-card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Smartphone className="h-5 w-5"/></div>
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-sm font-semibold">Xem trước cách AI trả kết quả</h3>
          <p className="text-xs leading-relaxed text-muted-foreground">Quét thử mẫu bình men lam và xem thẻ nhận diện, tỷ lệ tin cậy, màn hình chi tiết. Số liệu demo không phải kết quả AI thực.</p>
        </div>
      </div>
      <Button type="button" variant="outline" onClick={() => beginScan(true)}
        className="mt-4 h-12 w-full rounded-xl border-primary/25 text-sm font-semibold text-primary">
        <Sparkles className="mr-2 h-4 w-4"/> Trải nghiệm kết quả mẫu <ArrowRight className="ml-2 h-4 w-4"/>
      </Button>
    </div>}

    {resultReady && <section aria-live="polite" className="space-y-3">
      <div className="rounded-[20px] border border-amber-300/60 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
        <div className="flex items-center gap-2 font-semibold"><Info className="h-4 w-4"/> Đang xem kết quả minh họa</div>
        <p className="mt-1">3 gợi ý và tỷ lệ dưới đây là dữ liệu mẫu thiết kế giao diện, không phải AI đã phân tích ảnh của bạn. Không có mã hàng hoặc tồn kho thật.</p>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2"><SearchCheck className="h-5 w-5 text-primary"/><h3 className="text-lg font-bold">Mẫu sản phẩm tương tự</h3></div>
          <p className="mt-1 text-xs text-muted-foreground">Chọn một mẫu để xem chi tiết cách hiển thị.</p>
        </div>
        <Badge variant="outline" className="rounded-full">3 gợi ý demo</Badge>
      </div>
      <div className="space-y-3">
        {KIOT_AI_DEMO_MATCHES.map((candidate, index) => <MatchCard key={candidate.id} candidate={candidate} index={index}
          onOpen={() => setSelected(candidate)}/>)}
      </div>
      <div className="rounded-[20px] border bg-card p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700 dark:bg-blue-950 dark:text-blue-300"><ShieldCheck className="h-5 w-5"/></div>
          <div className="space-y-1"><p className="text-sm font-semibold">Nhân viên xác nhận mã cuối cùng</p>
            <p className="text-xs leading-relaxed text-muted-foreground">Khi kết nối KiotViet, kết quả thật sẽ có mã hàng, tồn theo chi nhánh và chức năng yêu cầu thêm ảnh nếu chưa chắc chắn.</p></div>
        </div>
      </div>
      <Button variant="outline" className="h-12 w-full rounded-2xl" onClick={reset}>
        <ArrowLeft className="mr-2 h-4 w-4"/> Quét sản phẩm khác
      </Button>
    </section>}

    <footer className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
      <ShieldCheck className="h-3.5 w-3.5"/> Giao diện thử nghiệm · Không tải ảnh lên máy chủ
    </footer>

    <Sheet open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}>
      <SheetContent side="bottom" className="mx-auto max-h-[86dvh] w-full max-w-3xl overflow-y-auto rounded-t-[28px] px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-5">
        {selected && <div className="space-y-4">
          <SheetHeader className="text-left">
            <div className="flex items-center justify-between"><Badge variant="secondary">Mô phỏng · Không phải mã thật</Badge>
              <button className="rounded-full p-2 text-muted-foreground hover:bg-muted" aria-label="Đóng" onClick={() => setSelected(null)}><X className="h-4 w-4"/></button>
            </div>
            <SheetTitle className="text-xl">{selected.name}</SheetTitle>
            <SheetDescription>Chi tiết cách hiển thị sản phẩm sau khi kết nối dữ liệu KiotViet.</SheetDescription>
          </SheetHeader>
          <div className="flex items-center justify-center rounded-2xl bg-gradient-to-br from-sky-50 via-white to-slate-100 py-7 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800"><SampleVase/></div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Độ tin cậy (minh họa)</p><p className="mt-1 text-lg font-bold">{selected.confidence}%</p></div>
            <div className="rounded-xl bg-muted/60 p-3"><p className="text-xs text-muted-foreground">Mã hàng Kiot</p><p className="mt-1 font-semibold">Chưa có</p></div>
          </div>
          <p className="rounded-xl border bg-card p-3 text-xs leading-relaxed"><b>Đặc điểm đối chiếu:</b> {selected.reason}</p>
          <div className="flex items-center gap-2 rounded-xl bg-muted/60 p-3 text-sm text-muted-foreground">
            <Warehouse className="h-4 w-4 shrink-0"/> Tồn kho và giá bán sẽ hiện khi đồng bộ KiotViet.
          </div>
          <Button className="h-12 w-full rounded-xl" disabled={!mayConfirmRealProduct(selected)}>
            <CheckCircle2 className="mr-2 h-4 w-4"/> Xác nhận đúng mã hàng
          </Button>
          <p className="text-center text-xs text-muted-foreground">Chức năng xác nhận bị khóa với dữ liệu mẫu để tránh ghi nhận sai.</p>
        </div>}
      </SheetContent>
    </Sheet>
  </div>;
}
