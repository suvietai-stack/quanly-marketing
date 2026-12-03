import { useMemo, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Star, Plus, Pencil, Trash2, CalendarCheck, Lock, CheckCircle2, AlertCircle, Clock, Circle, Target, X } from 'lucide-react';
import { PageHeader } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAuth, useCurrentUser } from '@/lib/auth';
import {
  CONFIDENCE, KR_KINDS, MONTH_STATUS, addMonths, checkinWeeks, fmtKrValue, krProgress, monthElapsedPct, monthLabel, monthStart, vnToday,
  weekLabel, weekStart, weekState, weeksOfMonth, weekDeadline, type CheckinState, type OkrConfidence, type OkrKrKind,
} from '@/lib/okr/logic';
import {
  closeMonth, deleteObjective, setObjectiveFocus, okrErr, okrKeys, readOkrMonth, reviewMonth, saveCheckin, saveObjective,
  type OkrCheckin, type OkrKeyResult, type OkrMonth, type OkrMonthData, type OkrObjective,
} from '@/lib/okr/api';

const fmtNum = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);
const krPct = (k: OkrKeyResult) => k.final_pct ?? krProgress(k.kind, k.start_value, k.target, k.current);
/** "35 / 100 lead", "40.000 đ → mục tiêu 30.000 đ", "Chưa xong". */
const krLine = (k: OkrKeyResult, v = k.current) => k.kind === 'done' ? fmtKrValue('done', v)
  : k.kind === 'decrease' || k.kind === 'percent' ? `${fmtKrValue(k.kind, v, k.unit)} · mục tiêu ${fmtKrValue(k.kind, k.target, k.unit)} (từ ${fmtKrValue(k.kind, k.start_value, k.unit)})`
  : `${fmtKrValue(k.kind, v, k.unit)} / ${fmtKrValue(k.kind, k.target, k.unit)}`;
const objPct = (o: OkrObjective) => avg(o.key_results.map(krPct));

function barTone(pct: number, elapsed: number) {
  if (pct >= elapsed - 5) return 'bg-emerald-500';
  if (pct >= elapsed - 20) return 'bg-amber-500';
  return 'bg-red-500';
}

function ProgressBar({ pct, elapsed }: { pct: number; elapsed: number }) {
  return (
    <div className="relative h-2 w-full overflow-visible rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all ${barTone(pct, elapsed)}`} style={{ width: `${pct}%` }} />
      <div className="absolute -inset-y-0.5 w-[3px] rounded-full bg-foreground/70" style={{ left: `calc(${elapsed}% - 1.5px)` }} title={`Hôm nay: đã qua ${elapsed}% thời gian tháng`} />
    </div>
  );
}

function ConfidenceBadge({ value }: { value: OkrConfidence | null }) {
  if (!value) return <span className="text-xs text-muted-foreground">Chưa check-in</span>;
  const c = CONFIDENCE[value];
  return <Badge variant="outline" className={`gap-1.5 px-2 py-0 text-[11px] font-medium ${c.badge}`}><span className={`h-2 w-2 rounded-full ${c.dot}`} />{c.label}</Badge>;
}

const STATE_UI: Record<CheckinState, { icon: typeof Circle; cls: string; label: string }> = {
  done: { icon: CheckCircle2, cls: 'text-emerald-600', label: 'Đã check-in' },
  late: { icon: Clock, cls: 'text-amber-600', label: 'Check-in muộn' },
  missing: { icon: AlertCircle, cls: 'text-red-600', label: 'Chưa check-in' },
  upcoming: { icon: Circle, cls: 'text-muted-foreground/50', label: 'Chưa đến hạn' },
};

function MonthSwitcher({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  return (
    <div className="flex items-center gap-1 rounded-xl border bg-background p-1">
      <Button variant="ghost" size="icon" aria-label="Tháng trước" onClick={() => onChange(addMonths(month, -1))}><ChevronLeft className="h-4 w-4" /></Button>
      <span className="min-w-24 text-center text-sm font-semibold">{monthLabel(month)}</span>
      <Button variant="ghost" size="icon" aria-label="Tháng sau" onClick={() => onChange(addMonths(month, 1))}><ChevronRight className="h-4 w-4" /></Button>
    </div>
  );
}

export function OkrPage() {
  const { user, can } = useCurrentUser();
  const canUse = can('okr.use');
  const canTeam = can('okr.view_team') || can('okr.confirm');
  const [month, setMonth] = useState(() => monthStart(vnToday()));
  const [tab, setTab] = useState<'mine' | 'team'>('mine');

  if (!canUse && !canTeam) {
    return <div className="space-y-3"><PageHeader title="Mục tiêu OKR" /><p className="text-muted-foreground">Bạn chưa được cấp quyền dùng Mục tiêu OKR.</p></div>;
  }
  return (
    <div className="mx-auto max-w-5xl space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-3 md:justify-between">
        <div className="hidden min-w-0 md:block">
          <h1 className="text-2xl font-bold tracking-tight">Mục tiêu OKR</h1>
          <p className="hidden text-sm text-muted-foreground sm:block">Đặt mục tiêu theo tháng · check-in mỗi tuần trước 20:00 Chủ nhật · chốt cuối tháng.</p>
        </div>
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>
      {canUse && canTeam ? (
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'mine' | 'team')}>
          <TabsList className="grid w-full grid-cols-2 sm:w-80"><TabsTrigger value="mine">OKR của tôi</TabsTrigger><TabsTrigger value="team">OKR của phòng</TabsTrigger></TabsList>
          <TabsContent value="mine" className="mt-4"><MyOkr month={month} actor={user?.id} /></TabsContent>
          <TabsContent value="team" className="mt-4"><TeamOkr month={month} actor={user?.id} canConfirm={can('okr.confirm')} /></TabsContent>
        </Tabs>
      ) : canUse ? <MyOkr month={month} actor={user?.id} /> : <TeamOkr month={month} actor={user?.id} canConfirm={can('okr.confirm')} />}
    </div>
  );
}

function useOkrMonth(actor: string | undefined, month: string, scope: 'mine' | 'team') {
  return useQuery({
    queryKey: okrKeys.month(actor, month, scope),
    queryFn: () => readOkrMonth(month, scope === 'mine' ? actor ?? null : null),
    enabled: !!actor,
    staleTime: 30_000,
  });
}

function MyOkr({ month, actor }: { month: string; actor: string | undefined }) {
  const q = useOkrMonth(actor, month, 'mine');
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: okrKeys.all(actor) });
  const [editing, setEditing] = useState<OkrObjective | 'new' | null>(null);
  const [checkin, setCheckin] = useState(false);
  const [closing, setClosing] = useState(false);
  const [deleting, setDeleting] = useState<OkrObjective | null>(null);
  const focus = useMutation({ mutationFn: (o: OkrObjective) => setObjectiveFocus(o.id, !o.is_focus), onSuccess: refresh, onError: (e) => toast.error(okrErr(e)) });
  const del = useMutation({ mutationFn: deleteObjective, onSuccess: () => { toast.success('Đã xoá mục tiêu'); refresh(); }, onError: (e) => toast.error(okrErr(e)) });

  if (q.isPending) return <p className="text-sm text-muted-foreground" aria-busy="true">Đang tải OKR…</p>;
  if (q.error) return <p role="alert" className="text-sm text-destructive">Không tải được OKR: {okrErr(q.error)} <Button size="sm" variant="outline" onClick={() => q.refetch()}>Thử lại</Button></p>;

  const { objectives, checkins } = q.data;
  const status: OkrMonth['status'] = q.data.months[0]?.status ?? 'open';
  const info = q.data.months[0];
  const open = status === 'open';
  const elapsed = monthElapsedPct(month);
  const allKrs = objectives.flatMap((o) => o.key_results);
  const weeks = checkinWeeks(month);
  const thisWeek = weekStart(vnToday());
  const thisWeekState = weekState(thisWeek, allKrs.map((k) => k.id), checkins);

  const total = avg(objectives.map(objPct));
  const hoursLeft = Math.ceil((weekDeadline(thisWeek).getTime() - Date.now()) / 3600000);
  const remind = open && allKrs.length > 0 && thisWeekState === 'upcoming' && hoursLeft <= 72;
  const canCheckin = open && allKrs.length > 0 && weeks.length > 0;

  return (
    <div className={`space-y-3 sm:space-y-4 ${canCheckin ? 'pb-20 md:pb-0' : ''}`}>
      <SummaryCard total={total} elapsed={elapsed} status={status} weekState={thisWeekState} week={thisWeek} />
      {info?.review_note && status === 'open' && <p className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><strong>Góp ý của quản lý:</strong> {info.review_note}</p>}
      {remind && <p className="flex items-center gap-2 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"><Clock className="h-4 w-4 shrink-0" />Còn {Math.max(hoursLeft, 0)} giờ đến hạn check-in (20:00 Chủ nhật).</p>}

      {open && (
        <div className="flex gap-2">
          <Button className="flex-1 sm:flex-none" onClick={() => setEditing('new')}><Plus className="mr-1.5 h-4 w-4" />Thêm mục tiêu</Button>
          {canCheckin && <Button variant="secondary" className="hidden md:inline-flex" onClick={() => setCheckin(true)}><CalendarCheck className="mr-1.5 h-4 w-4" />Check-in tuần</Button>}
          {objectives.length > 0 && <Button variant="outline" className="flex-1 sm:ml-auto sm:flex-none" onClick={() => setClosing(true)}><Lock className="mr-1.5 h-4 w-4" />Chốt tháng</Button>}
        </div>
      )}
      {!open && <p className="flex items-start gap-2 rounded-2xl border bg-muted/40 p-3 text-sm"><Lock className="mt-0.5 h-4 w-4 shrink-0" /><span>OKR {monthLabel(month).toLowerCase()} đã chốt, chỉ xem.{info?.lesson && <span className="block text-muted-foreground">Bài học: {info.lesson}</span>}</span></p>}

      {objectives.length === 0 ? (
        <div className="rounded-3xl border border-dashed p-6 text-center sm:p-8">
          <Target className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-medium">Chưa có mục tiêu cho {monthLabel(month).toLowerCase()}</p>
          <p className="text-sm text-muted-foreground">Đặt 1–3 mục tiêu, mỗi mục tiêu có thể chia thành nhiều kết quả then chốt (tối đa 10).</p>
        </div>
      ) : objectives.map((o) => (
        <ObjectiveCard key={o.id} o={o} checkins={checkins} elapsed={elapsed}
          actions={open && <div className="-mr-2 -mt-1 flex">
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-pressed={o.is_focus} disabled={focus.isPending}
              aria-label={o.is_focus ? 'Bỏ đánh dấu mục tiêu trọng tâm' : 'Đánh dấu mục tiêu trọng tâm'} title="Mục tiêu trọng tâm"
              onClick={() => focus.mutate(o)}><Star className={`h-4 w-4 ${o.is_focus ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} /></Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Sửa mục tiêu" onClick={() => setEditing(o)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" aria-label="Xoá mục tiêu" disabled={del.isPending} onClick={() => setDeleting(o)}><Trash2 className="h-4 w-4" /></Button>
          </div>} />
      ))}

      {canCheckin && (
        <div className="sticky bottom-0 z-20 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:hidden">
          <Button className="h-12 w-full rounded-2xl text-base" onClick={() => setCheckin(true)}>
            <CalendarCheck className="mr-2 h-5 w-5" />{thisWeekState === 'done' || thisWeekState === 'late' ? 'Cập nhật check-in tuần' : 'Check-in tuần này'}
          </Button>
        </div>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent className="max-md:w-[calc(100%-2rem)] max-md:rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá mục tiêu này?</AlertDialogTitle>
            <AlertDialogDescription>"{deleting?.title}" và toàn bộ KR, check-in của nó sẽ bị xoá, không khôi phục được.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="max-md:flex-row max-md:gap-2">
            <AlertDialogCancel className="max-md:mt-0 max-md:flex-1">Huỷ</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90 max-md:flex-1" onClick={() => deleting && del.mutate(deleting.id)}>Xoá</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editing && <ObjectiveDialog month={month} objective={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={refresh} />}
      {checkin && <CheckinDialog objectives={objectives} checkins={checkins} weeks={weeks} onClose={() => setCheckin(false)} onSaved={refresh} />}
      {closing && <CloseDialog month={month} objectives={objectives} onClose={() => setClosing(false)} onSaved={refresh} />}
    </div>
  );
}

const STROKE: Record<string, string> = { 'bg-emerald-500': 'stroke-emerald-500', 'bg-amber-500': 'stroke-amber-500', 'bg-red-500': 'stroke-red-500' };

function SummaryCard({ total, elapsed, status, weekState: ws, week }: { total: number; elapsed: number; status: OkrMonth['status']; weekState: CheckinState; week: string }) {
  const tone = barTone(total, elapsed);
  const W = STATE_UI[ws];
  return (
    <div className="flex items-center gap-4 rounded-3xl border bg-card p-4 sm:p-5">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 36 36" className="h-16 w-16 -rotate-90" aria-hidden="true">
          <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" className="stroke-muted" />
          {total > 0 && <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="4" strokeLinecap="round" pathLength={100}
            strokeDasharray={`${total} 100`} className={STROKE[tone]} />}
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">{Math.round(total)}%</span>
      </div>
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="font-semibold">{MONTH_STATUS[status]}</p>
        <p className="text-muted-foreground">Đã qua {elapsed}% thời gian tháng</p>
        <p className={`flex items-center gap-1.5 ${W.cls}`}><W.icon className="h-4 w-4" /><span className="truncate">{W.label} · tuần {weekLabel(week)}</span></p>
      </div>
    </div>
  );
}

function ObjectiveCard({ o, checkins, elapsed, actions }: { o: OkrObjective; checkins: OkrCheckin[]; elapsed: number; actions?: ReactNode }) {
  const [history, setHistory] = useState(false);
  const krIds = new Set(o.key_results.map((k) => k.id));
  const rows = checkins.filter((c) => krIds.has(c.kr_id));
  const pct = objPct(o);
  return (
    <section className={`rounded-3xl border bg-card p-4 sm:p-5 ${o.is_focus ? "border-amber-400/60 ring-1 ring-amber-400/30" : ""}`}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary sm:h-11 sm:w-11 sm:text-sm">{Math.round(pct)}%</div>
        <div className="min-w-0 flex-1">
          {o.is_focus && <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />Mục tiêu trọng tâm</span>}
          <h3 className="font-semibold leading-snug">{o.title}</h3>
          {o.description && <p className="mt-0.5 text-sm text-muted-foreground">{o.description}</p>}
        </div>
        {actions}
      </div>
      <ul className="mt-3 space-y-3.5 sm:mt-4 sm:space-y-4">
        {o.key_results.map((k) => {
          const p = krPct(k);
          return (
            <li key={k.id} className={`space-y-1.5 ${k.is_focus ? "-mx-2 rounded-2xl bg-amber-400/5 p-2" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium leading-snug">{k.is_focus && <span className="mr-1.5 inline-flex items-center gap-0.5 rounded-full bg-amber-400/15 px-1.5 py-0.5 align-middle text-[11px] font-semibold text-amber-700 dark:text-amber-300"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />Trọng tâm</span>}{k.title}</span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{p}%</span>
              </div>
              <ProgressBar pct={p} elapsed={elapsed} />
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground tabular-nums">{krLine(k)}{k.final_pct != null && ' · đã chốt'}</p>
                <ConfidenceBadge value={k.confidence} />
              </div>
            </li>
          );
        })}
      </ul>
      {rows.length > 0 && (
        <div className="mt-4 border-t pt-3">
          <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={() => setHistory((v) => !v)}>
            {history ? 'Ẩn lịch sử check-in' : `Xem lịch sử check-in (${new Set(rows.map((r) => r.week_start)).size} tuần)`}
          </button>
          {history && <CheckinHistory krs={o.key_results} rows={rows} />}
        </div>
      )}
    </section>
  );
}

function CheckinHistory({ krs, rows }: { krs: OkrKeyResult[]; rows: OkrCheckin[] }) {
  const weeks = [...new Set(rows.map((r) => r.week_start))].sort().reverse();
  return (
    <ol className="mt-3 space-y-3">
      {weeks.map((w) => {
        const wr = rows.filter((r) => r.week_start === w);
        const note = wr.find((r) => r.done || r.blockers || r.next_steps);
        return (
          <li key={w} className="rounded-xl bg-muted/40 p-3 text-sm">
            <p className="font-medium">Tuần {weekLabel(w)}{wr.some((r) => r.is_late) && <Badge variant="outline" className="ml-2 border-amber-500/50 text-amber-700">Nộp muộn</Badge>}</p>
            <ul className="mt-1 space-y-0.5">
              {wr.map((r) => { const k = krs.find((x) => x.id === r.kr_id); return k && (
                <li key={r.id} className="flex flex-wrap items-center gap-2"><span className={`h-2 w-2 rounded-full ${CONFIDENCE[r.confidence].dot}`} />{k.title}: <strong>{krLine(k, r.value)}</strong></li>
              ); })}
            </ul>
            {note && <div className="mt-2 space-y-0.5 text-muted-foreground">
              {note.done && <p><span className="font-medium text-foreground">Đã làm:</span> {note.done}</p>}
              {note.blockers && <p><span className="font-medium text-foreground">Vướng:</span> {note.blockers}</p>}
              {note.next_steps && <p><span className="font-medium text-foreground">Tuần tới:</span> {note.next_steps}</p>}
            </div>}
          </li>
        );
      })}
    </ol>
  );
}

type KrDraft = { id?: string; title: string; kind: OkrKrKind; focus: boolean; start: string; target: string; unit: string };
const emptyKr = (): KrDraft => ({ title: '', kind: 'increase', focus: false, start: '', target: '', unit: '' });
const MAX_KRS = 10;
function krDraftError(k: KrDraft): string | null {
  if (!k.title.trim()) return 'Nhập tên KR';
  if (k.kind === 'done') return null;
  const t = Number(k.target), st = KR_KINDS[k.kind].needsStart ? Number(k.start) : 0;
  if (k.target === '' || !(t >= 0)) return 'Nhập mục tiêu';
  if (KR_KINDS[k.kind].needsStart && (k.start === '' || !(st >= 0))) return 'Nhập điểm bắt đầu';
  if (k.kind === 'decrease' ? t >= st : t <= st) return k.kind === 'decrease' ? 'Mục tiêu phải nhỏ hơn điểm bắt đầu' : 'Mục tiêu phải lớn hơn điểm bắt đầu';
  return null;
}

function ObjectiveDialog({ month, objective, onClose, onSaved }: { month: string; objective: OkrObjective | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(objective?.title ?? '');
  const [description, setDescription] = useState(objective?.description ?? '');
  const [krs, setKrs] = useState<KrDraft[]>(objective?.key_results.map((k) => ({ id: k.id, title: k.title, kind: k.kind, focus: k.is_focus, start: String(k.start_value), target: k.kind === 'done' ? '1' : String(k.target), unit: k.unit })) ?? [emptyKr()]);
  const valid = title.trim() && krs.length > 0 && krs.every((k) => !krDraftError(k));
  const save = useMutation({
    mutationFn: () => saveObjective({ id: objective?.id ?? null, month, title: title.trim(), description: description.trim(),
      krs: krs.map((k) => ({ id: k.id, title: k.title.trim(), kind: k.kind, focus: k.focus, start: KR_KINDS[k.kind].needsStart ? Number(k.start) : 0, target: k.kind === 'done' ? 1 : Number(k.target), unit: k.kind === 'increase' ? k.unit.trim() : '' })) }),
    onSuccess: () => { toast.success(objective ? 'Đã lưu mục tiêu' : 'Đã thêm mục tiêu'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  const setKr = (i: number, patch: Partial<KrDraft>) => setKrs((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader>
          <DialogTitle>{objective ? 'Sửa mục tiêu' : 'Thêm mục tiêu'} · {monthLabel(month)}</DialogTitle>
          <DialogDescription>Mục tiêu (O) là điều bạn muốn đạt. Chia mục tiêu thành các kết quả then chốt (KR) nhỏ, mỗi KR chọn một kiểu đo.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="okr-title">Mục tiêu</Label>
            <Input id="okr-title" value={title} maxLength={300} placeholder="VD: Website thành kênh ra khách chính" onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="okr-desc">Mô tả (không bắt buộc)</Label>
            <Textarea id="okr-desc" rows={2} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="space-y-2">
            <Label>Kết quả then chốt (KR) · {krs.length}/{MAX_KRS}</Label>
            {krs.map((k, i) => {
              const meta = KR_KINDS[k.kind];
              const err = k.title.trim() || k.target || k.start ? krDraftError(k) : null;
              return (
                <div key={k.id ?? `new-${i}`} className="space-y-2 rounded-2xl border p-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                    <Input aria-label={`Tên KR ${i + 1}`} value={k.title} maxLength={300} placeholder={meta.example.replace(/^VD: /, 'VD: ')} onChange={(e) => setKr(i, { title: e.target.value })} />
                    <Button variant="ghost" size="icon" className="shrink-0" aria-pressed={k.focus} aria-label={k.focus ? `Bỏ đánh dấu trọng tâm KR ${i + 1}` : `Đánh dấu KR ${i + 1} là trọng tâm`}
                      title="KR trọng tâm" onClick={() => setKr(i, { focus: !k.focus })}><Star className={`h-4 w-4 ${k.focus ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} /></Button>
                    <Button variant="ghost" size="icon" className="shrink-0" aria-label={`Bỏ KR ${i + 1}`} disabled={krs.length === 1} onClick={() => setKrs((xs) => xs.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Kiểu đo KR ${i + 1}`}>
                    {(Object.keys(KR_KINDS) as OkrKrKind[]).map((kk) => (
                      <button key={kk} type="button" role="radio" aria-checked={k.kind === kk}
                        className={`min-h-8 rounded-full border px-3 text-xs transition ${k.kind === kk ? 'border-primary bg-primary/10 font-semibold text-primary' : 'hover:bg-muted'}`}
                        onClick={() => setKr(i, { kind: kk })}>{KR_KINDS[kk].label}</button>
                    ))}
                  </div>
                  {k.kind !== 'done' && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {meta.needsStart && <Input aria-label={`Điểm bắt đầu KR ${i + 1}`} type="number" inputMode="decimal" min={0} value={k.start} placeholder={k.kind === 'percent' ? 'Bắt đầu (%)' : 'Bắt đầu'} onChange={(e) => setKr(i, { start: e.target.value })} />}
                      <Input aria-label={`Mục tiêu KR ${i + 1}`} type="number" inputMode="decimal" min={0} value={k.target}
                        placeholder={k.kind === 'money' ? 'Mục tiêu (đ)' : k.kind === 'percent' ? 'Mục tiêu (%)' : 'Mục tiêu'} onChange={(e) => setKr(i, { target: e.target.value })} />
                      {k.kind === 'increase' && <Input aria-label={`Đơn vị KR ${i + 1}`} value={k.unit} maxLength={40} placeholder="Đơn vị (lead, bài…)" onChange={(e) => setKr(i, { unit: e.target.value })} />}
                    </div>
                  )}
                  <p className={`text-xs ${err ? 'text-destructive' : 'text-muted-foreground'}`}>{err ?? `${meta.hint}. ${meta.example}`}{!err && ' · Bấm ⭐ để đánh dấu KR trọng tâm.'}</p>
                </div>
              );
            })}
            {krs.length < MAX_KRS && <Button variant="outline" size="sm" onClick={() => setKrs((xs) => [...xs, emptyKr()])}><Plus className="mr-1 h-4 w-4" />Thêm KR</Button>}
            {objective && <p className="text-xs text-muted-foreground">Bỏ một KR sẽ xoá luôn các check-in của KR đó.</p>}
          </div>
        </div>
        <DialogFooter className="sticky bottom-0 -mx-4 gap-2 border-t bg-background px-4 pt-3 max-md:flex-row sm:-mx-6 sm:px-6"><Button variant="outline" className="max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="max-md:flex-1" disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang lưu…' : 'Lưu mục tiêu'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CheckinDialog({ objectives, checkins, weeks, onClose, onSaved }: { objectives: OkrObjective[]; checkins: OkrCheckin[]; weeks: string[]; onClose: () => void; onSaved: () => void }) {
  const [week, setWeek] = useState(weeks[0]);
  const krs = objectives.flatMap((o) => o.key_results);
  const existing = (krId: string, w: string) => checkins.find((c) => c.kr_id === krId && c.week_start === w);
  const initial = (w: string) => Object.fromEntries(krs.map((k) => { const e = existing(k.id, w); return [k.id, { value: String(e?.value ?? k.current), confidence: (e?.confidence ?? k.confidence ?? '') as OkrConfidence | '' }]; }));
  const [vals, setVals] = useState(() => initial(weeks[0]));
  const firstNote = (w: string) => checkins.find((c) => c.week_start === w && krs.some((k) => k.id === c.kr_id));
  const [done, setDone] = useState(firstNote(weeks[0])?.done ?? '');
  const [blockers, setBlockers] = useState(firstNote(weeks[0])?.blockers ?? '');
  const [next, setNext] = useState(firstNote(weeks[0])?.next_steps ?? '');
  const late = Date.now() > weekDeadline(week).getTime();
  const valid = krs.every((k) => vals[k.id]?.confidence && vals[k.id]?.value !== '' && Number(vals[k.id]?.value) >= 0);
  const save = useMutation({
    mutationFn: async () => {
      for (const k of krs) {
        await saveCheckin({ krId: k.id, week, value: Number(vals[k.id].value), confidence: vals[k.id].confidence as OkrConfidence, done, blockers, next });
      }
    },
    onSuccess: () => { toast.success(late ? 'Đã check-in (nộp muộn)' : 'Đã check-in tuần'); onSaved(); onClose(); },
    onError: (e) => { toast.error(okrErr(e)); onSaved(); },
  });
  const switchWeek = (w: string) => { setWeek(w); setVals(initial(w)); const n = firstNote(w); setDone(n?.done ?? ''); setBlockers(n?.blockers ?? ''); setNext(n?.next_steps ?? ''); };
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader>
          <DialogTitle>Check-in tuần</DialogTitle>
          <DialogDescription>Nhập con số hiện tại (cộng dồn từ đầu tháng) và mức tự tin cho từng KR. Hạn: 20:00 Chủ nhật.</DialogDescription>
        </DialogHeader>
        {weeks.length > 1 && (
          <div className="flex flex-wrap gap-2">{weeks.map((w) => <Button key={w} size="sm" variant={w === week ? 'default' : 'outline'} onClick={() => switchWeek(w)}>Tuần {weekLabel(w)}</Button>)}</div>
        )}
        {late && <p className="rounded-lg bg-amber-500/10 p-2 text-sm text-amber-700">Tuần này đã quá hạn 20:00 Chủ nhật — check-in sẽ được ghi nhận là nộp muộn.</p>}
        <div className="space-y-3">
          {objectives.map((o) => (
            <div key={o.id} className="space-y-2">
              <p className="text-sm font-semibold">{o.title}</p>
              {o.key_results.map((k) => (
                <div key={k.id} className="space-y-2 rounded-xl border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm">{k.title}</span>
                    {k.kind === 'done' ? (
                      <span className="flex gap-1.5">{[0, 1].map((v) => (
                        <button key={v} type="button" aria-pressed={vals[k.id]?.value === String(v)}
                          className={`min-h-10 rounded-full border px-3 text-sm ${vals[k.id]?.value === String(v) ? (v ? 'border-emerald-500 bg-emerald-500/10 font-medium text-emerald-700' : 'border-foreground bg-foreground/5 font-medium') : 'hover:bg-muted'}`}
                          onClick={() => setVals((x) => ({ ...x, [k.id]: { ...x[k.id], value: String(v) } }))}>{v ? 'Đã xong' : 'Chưa xong'}</button>
                      ))}</span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-sm"><Input aria-label={`Hiện tại: ${k.title}`} type="number" inputMode="decimal" min={0} className="h-10 w-28 text-base"
                        value={vals[k.id]?.value ?? ''} onChange={(e) => setVals((v) => ({ ...v, [k.id]: { ...v[k.id], value: e.target.value } }))} />
                        <span className="text-muted-foreground">{k.kind === 'decrease' || k.kind === 'percent' ? `→ ${fmtKrValue(k.kind, k.target, k.unit)}` : `/ ${fmtKrValue(k.kind, k.target, k.unit)}`}</span></span>
                    )}
                  </div>
                  <div className="flex gap-1.5" role="radiogroup" aria-label={`Mức tự tin: ${k.title}`}>
                    {(Object.keys(CONFIDENCE) as OkrConfidence[]).map((c) => (
                      <button key={c} type="button" role="radio" aria-checked={vals[k.id]?.confidence === c}
                        className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full border px-2 text-sm transition sm:flex-none sm:px-3 ${vals[k.id]?.confidence === c ? 'border-foreground bg-foreground/5 font-medium' : 'hover:bg-muted'}`}
                        onClick={() => setVals((v) => ({ ...v, [k.id]: { ...v[k.id], confidence: c } }))}>
                        <span className={`h-2.5 w-2.5 rounded-full ${CONFIDENCE[c].dot}`} />{CONFIDENCE[c].label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
          <div className="grid gap-3">
            <div className="space-y-1.5"><Label htmlFor="ci-done">Tuần qua đã làm gì</Label><Textarea id="ci-done" rows={2} maxLength={2000} value={done} onChange={(e) => setDone(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="ci-block">Đang vướng gì</Label><Textarea id="ci-block" rows={2} maxLength={2000} value={blockers} onChange={(e) => setBlockers(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="ci-next">Tuần tới sẽ làm gì</Label><Textarea id="ci-next" rows={2} maxLength={2000} value={next} onChange={(e) => setNext(e.target.value)} /></div>
          </div>
        </div>
        <DialogFooter className="sticky bottom-0 -mx-4 gap-2 border-t bg-background px-4 pt-3 max-md:flex-row sm:-mx-6 sm:px-6"><Button variant="outline" className="max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="max-md:flex-1" disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang gửi…' : 'Gửi check-in'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseDialog({ month, objectives, onClose, onSaved }: { month: string; objectives: OkrObjective[]; onClose: () => void; onSaved: () => void }) {
  const [lesson, setLesson] = useState('');
  const save = useMutation({
    mutationFn: () => closeMonth(month, lesson.trim()),
    onSuccess: () => { toast.success('Đã chốt OKR tháng, chờ quản lý xác nhận'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader>
          <DialogTitle>Chốt OKR {monthLabel(month).toLowerCase()}</DialogTitle>
          <DialogDescription>Sau khi chốt, bạn không sửa hay check-in được nữa. % hoàn thành tính theo kiểu đo của từng KR (tối đa 100%).</DialogDescription>
        </DialogHeader>
        <ul className="space-y-1 text-sm">
          {objectives.flatMap((o) => o.key_results).map((k) => <li key={k.id} className="flex justify-between gap-2"><span>{k.title}</span><strong>{krPct(k)}%</strong></li>)}
        </ul>
        <div className="space-y-1.5"><Label htmlFor="okr-lesson">Bài học rút ra</Label>
          <Textarea id="okr-lesson" rows={3} maxLength={4000} value={lesson} placeholder="Điều gì hiệu quả, điều gì cần làm khác tháng sau?" onChange={(e) => setLesson(e.target.value)} /></div>
        <DialogFooter className="sticky bottom-0 -mx-4 gap-2 border-t bg-background px-4 pt-3 max-md:flex-row sm:-mx-6 sm:px-6"><Button variant="outline" className="max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="max-md:flex-1" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang chốt…' : 'Chốt tháng'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function TeamOkr({ month, actor, canConfirm }: { month: string; actor: string | undefined; canConfirm: boolean }) {
  const q = useOkrMonth(actor, month, 'team');
  const users = useAuth((s) => s.users);
  const [viewing, setViewing] = useState<string | null>(null);
  const weeks = weeksOfMonth(month);
  const rows = useMemo(() => {
    if (!q.data) return [];
    const ids = new Set([...q.data.objectives.map((o) => o.user_id), ...q.data.months.map((m) => m.user_id)]);
    return [...ids].map((id) => {
      const objectives = q.data.objectives.filter((o) => o.user_id === id);
      const krs = objectives.flatMap((o) => o.key_results);
      return {
        id, name: users.find((u) => u.id === id)?.fullName ?? 'Nhân viên', objectives,
        pct: avg(objectives.map(objPct)), offTrack: krs.filter((k) => k.confidence === 'off_track').length,
        weekStates: weeks.map((w) => weekState(w, krs.map((k) => k.id), q.data.checkins)),
        month: q.data.months.find((m) => m.user_id === id),
      };
    }).sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  }, [q.data, users, weeks]);

  if (q.isPending) return <p className="text-sm text-muted-foreground" aria-busy="true">Đang tải OKR của phòng…</p>;
  if (q.error) return <p role="alert" className="text-sm text-destructive">Không tải được OKR: {okrErr(q.error)} <Button size="sm" variant="outline" onClick={() => q.refetch()}>Thử lại</Button></p>;
  if (rows.length === 0) return <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Chưa ai đặt OKR cho {monthLabel(month).toLowerCase()}.</p>;
  const viewRow = rows.find((r) => r.id === viewing);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {(Object.keys(STATE_UI) as CheckinState[]).map((s) => { const I = STATE_UI[s].icon; return <span key={s} className="flex items-center gap-1"><I className={`h-3.5 w-3.5 ${STATE_UI[s].cls}`} />{STATE_UI[s].label}</span>; })}
      </div>
      <ul className="space-y-2 md:hidden">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => setViewing(r.id)} className="w-full rounded-3xl border bg-card p-4 text-left active:bg-muted/60">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{r.name}</span>
                <span className="text-sm font-semibold tabular-nums">{r.objectives.length ? `${r.pct}%` : '—'}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex gap-1.5" aria-label="Check-in theo tuần">
                  {r.weekStates.map((s, i) => { const I = STATE_UI[s].icon; return <I key={weeks[i]} aria-label={`${weekLabel(weeks[i])}: ${STATE_UI[s].label}`} className={`h-4 w-4 ${STATE_UI[s].cls}`} />; })}
                </div>
                <span className="text-xs text-muted-foreground">{r.offTrack > 0 && <span className="mr-2 font-medium text-red-600">{r.offTrack} KR khó đạt</span>}{MONTH_STATUS[r.month?.status ?? 'open']}</span>
              </div>
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-2xl border md:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-3 font-medium">Nhân viên</th><th className="p-3 font-medium">Hoàn thành</th><th className="p-3 font-medium">KR khó đạt</th>
              {weeks.map((w) => <th key={w} className="p-3 text-center font-medium">{weekLabel(w).split(' – ')[0]}</th>)}
              <th className="p-3 font-medium">Tháng</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3">{r.objectives.length ? `${r.pct}%` : '—'}</td>
                <td className="p-3">{r.offTrack ? <Badge variant="destructive">{r.offTrack}</Badge> : <span className="text-muted-foreground">0</span>}</td>
                {r.weekStates.map((s, i) => { const I = STATE_UI[s].icon; return <td key={weeks[i]} className="p-3 text-center"><I aria-label={STATE_UI[s].label} className={`mx-auto h-4 w-4 ${STATE_UI[s].cls}`} /></td>; })}
                <td className="p-3 text-xs">{MONTH_STATUS[r.month?.status ?? 'open']}</td>
                <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => setViewing(r.id)}>Xem</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Sheet open={!!viewRow} onOpenChange={(v) => !v && setViewing(null)}>
        <SheetContent className="w-full overflow-y-auto p-4 sm:max-w-xl sm:p-6">
          {viewRow && q.data && <MemberDetail month={month} row={viewRow} data={q.data} canConfirm={canConfirm} actor={actor} onDone={() => setViewing(null)} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function MemberDetail({ month, row, data, canConfirm, actor, onDone }: {
  month: string; row: { id: string; name: string; objectives: OkrObjective[]; month?: OkrMonth }; data: OkrMonthData; canConfirm: boolean; actor: string | undefined; onDone: () => void;
}) {
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const review = useMutation({
    mutationFn: (approve: boolean) => reviewMonth(row.id, month, approve, note.trim()),
    onSuccess: (_d, approve) => { toast.success(approve ? 'Đã xác nhận OKR tháng' : 'Đã trả lại cho nhân viên'); qc.invalidateQueries({ queryKey: okrKeys.all(actor) }); onDone(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  const status = row.month?.status ?? 'open';
  return (
    <div className="space-y-4">
      <SheetHeader><SheetTitle>{row.name} · {monthLabel(month)}</SheetTitle></SheetHeader>
      <p className="text-sm text-muted-foreground">{MONTH_STATUS[status]}{row.month?.lesson && <><br /><span className="text-foreground">Bài học:</span> {row.month.lesson}</>}</p>
      {row.objectives.length === 0 && <p className="text-sm text-muted-foreground">Chưa có mục tiêu.</p>}
      {row.objectives.map((o) => <ObjectiveCard key={o.id} o={o} checkins={data.checkins} elapsed={monthElapsedPct(month)} />)}
      {canConfirm && status === 'closed' && (
        <div className="space-y-2 rounded-2xl border p-4">
          <Label htmlFor="okr-review">Góp ý (không bắt buộc)</Label>
          <Textarea id="okr-review" rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex gap-2">
            <Button disabled={review.isPending} onClick={() => review.mutate(true)}><CheckCircle2 className="mr-1.5 h-4 w-4" />Xác nhận</Button>
            <Button variant="outline" disabled={review.isPending} onClick={() => review.mutate(false)}>Trả lại để sửa</Button>
          </div>
        </div>
      )}
    </div>
  );
}
