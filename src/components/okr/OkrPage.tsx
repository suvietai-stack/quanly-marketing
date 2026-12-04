import { useMemo, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Star, Plus, Pencil, Trash2, CalendarCheck, Lock, CheckCircle2, AlertCircle, Clock, Circle, Target, X, CalendarRange, Flag } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import {
  CONFIDENCE, DUE_TONE, KG_STATUS, KR_KINDS, addDays, addMonths, cycleElapsedPct, cycleLabel, cyclePresets, daysUntil, dueInfo, fmtKrValue,
  kgCheckinWeeks, krProgress, monthEnd, monthLabel, monthStart, overlaps, vnToday, weekLabel, weekStart, weekState, weeksOfMonth, weekDeadline,
  type CheckinState, type KgStatus, type OkrConfidence, type OkrKrKind,
} from '@/lib/okr/logic';
import { MKT_ROLES, MKT_TEMPLATES, MKT_UNITS, type KgTemplate, type MktRole } from '@/lib/okr/templates';
import { CUMULATIVE_KINDS, KIND_GROUPS, QUICK_METRICS, hasUnit } from '@/lib/k3d/logic';
import {
  closeKg, deleteObjective, setObjectiveFocus, okrErr, okrKeys, readOkrMonth, reviewKg, saveObjective, saveReview, leadReview, setKrValue, checkKr,
  type OkrKeyResult, type OkrMonthData, type OkrObjective, type OkrReview,
} from '@/lib/okr/api';

const fmtNum = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);
const krPct = (k: OkrKeyResult) => k.final_pct ?? krProgress(k.kind, k.start_value, k.target, k.current);
/** "35 / 100 lead", "40.000 đ → mục tiêu 30.000 đ", "Chưa xong". */
const krLine = (k: OkrKeyResult, v = k.current) => k.kind === 'done' ? fmtKrValue('done', v)
  : k.kind === 'checklist' ? `${fmtNum(v)}/${fmtNum(k.target)} bước`
  : k.kind === 'max' || k.kind === 'budget' ? `${fmtKrValue(k.kind, v, k.unit)} · tối đa ${fmtKrValue(k.kind, k.target, k.unit)}`
  : k.kind === 'decrease' ? `${fmtKrValue(k.kind, v, k.unit)} · mục tiêu ${fmtKrValue(k.kind, k.target, k.unit)} (từ ${fmtKrValue(k.kind, k.start_value, k.unit)})`
  : `${fmtKrValue(k.kind, v, k.unit)} / ${fmtKrValue(k.kind, k.target, k.unit)}`;
const objPct = (o: OkrObjective) => avg(o.key_results.map(krPct));
/** Check-in tuần tính theo KG: mỗi KG một bản tự đánh giá. */
const asRows = (rs: OkrReview[]) => rs.map((r) => ({ kr_id: r.objective_id, week_start: r.week_start, is_late: r.is_late }));
const latestReview = (rs: OkrReview[], objectiveId: string) => [...rs].filter((r) => r.objective_id === objectiveId).sort((a, b) => b.week_start.localeCompare(a.week_start))[0];
const CUMULATIVE = new Set<string>(CUMULATIVE_KINDS);
/** KG chạy trong tuần (Thứ 2 → Chủ nhật). */
const inWeek = (o: OkrObjective, w: string) => overlaps(o.start_date, o.end_date, w, addDays(w, 6));
/** Bottom sheet trên điện thoại, hộp thoại giữa màn hình trên máy tính. */
const SHEET = 'max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]';
const STICKY_FOOTER = 'sticky bottom-0 -mx-4 gap-2 border-t bg-background px-4 pt-3 max-md:flex-row sm:-mx-6 sm:px-6';

function barTone(pct: number, elapsed: number) {
  if (pct >= elapsed - 5) return 'bg-emerald-500';
  if (pct >= elapsed - 20) return 'bg-amber-500';
  return 'bg-red-500';
}

function ProgressBar({ pct, elapsed }: { pct: number; elapsed: number }) {
  return (
    <div className="relative h-2 w-full overflow-visible rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all ${barTone(pct, elapsed)}`} style={{ width: `${pct}%` }} />
      <div className="absolute -inset-y-0.5 w-[3px] rounded-full bg-foreground/70" style={{ left: `calc(${elapsed}% - 1.5px)` }} title={`Hôm nay: đã qua ${elapsed}% thời gian KG`} />
    </div>
  );
}

function ConfidenceBadge({ value }: { value: OkrConfidence | null }) {
  if (!value) return null;
  const c = CONFIDENCE[value];
  return <Badge variant="outline" className={`gap-1.5 px-2 py-0 text-[11px] font-medium ${c.badge}`}><span className={`h-2 w-2 rounded-full ${c.dot}`} />{c.label}</Badge>;
}

const STATE_UI: Record<CheckinState, { icon: typeof Circle; cls: string; label: string }> = {
  done: { icon: CheckCircle2, cls: 'text-emerald-600', label: 'Đã check-in' },
  late: { icon: Clock, cls: 'text-amber-600', label: 'Check-in muộn' },
  missing: { icon: AlertCircle, cls: 'text-red-600', label: 'Chưa check-in' },
  upcoming: { icon: Circle, cls: 'text-muted-foreground/50', label: 'Chưa đến hạn' },
};

const STATUS_CHIP: Record<KgStatus, string> = {
  open: 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200',
  closed: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
};

/** Chip thời gian KG: "15/12 → 20/1 · còn 46 ngày". */
function CycleChip({ o }: { o: OkrObjective }) {
  const left = daysUntil(o.end_date);
  const ended = o.status === 'open' && left < 0;
  const tail = o.status !== 'open' ? '' : ended ? ' · đã hết hạn' : left === 0 ? ' · hết hạn hôm nay' : daysUntil(o.start_date) > 0 ? ` · bắt đầu sau ${daysUntil(o.start_date)} ngày` : ` · còn ${left} ngày`;
  return <span className={cn('inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium', ended ? 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' : 'bg-muted text-muted-foreground')}>
    <CalendarRange className="h-3.5 w-3.5 shrink-0" />{cycleLabel(o.start_date, o.end_date)}{tail}</span>;
}

function DueChip({ k }: { k: OkrKeyResult }) {
  if (!k.due_date) return null;
  const d = dueInfo(k.due_date, krPct(k));
  return <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-[11px] font-medium', DUE_TONE[d.tone])}><Flag className="h-3 w-3" />{d.label}</span>;
}

function MonthSwitcher({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  return (
    <div className="flex w-full items-center gap-1 rounded-2xl border bg-card p-1 md:w-auto">
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Tháng trước" onClick={() => onChange(addMonths(month, -1))}><ChevronLeft className="h-4 w-4" /></Button>
      <button type="button" className="flex-1 text-center text-sm font-semibold md:min-w-28" onClick={() => onChange(monthStart(vnToday()))} title="Về tháng này">{monthLabel(month)}</button>
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Tháng sau" onClick={() => onChange(addMonths(month, 1))}><ChevronRight className="h-4 w-4" /></Button>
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
    return <div className="space-y-3"><PageHeader title="Mục tiêu KG" /><p className="text-muted-foreground">Bạn chưa được cấp quyền dùng Mục tiêu KG.</p></div>;
  }
  return (
    <div className="mx-auto max-w-5xl space-y-3 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-3 md:justify-between">
        <div className="hidden min-w-0 md:block">
          <h1 className="text-2xl font-bold tracking-tight">Mục tiêu KG</h1>
          <p className="text-sm text-muted-foreground">Mỗi KG có thời gian riêng · KF có hạn · 3K hằng ngày tự cộng dồn · tự đánh giá mỗi tuần.</p>
        </div>
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>
      {canUse && canTeam ? (
        <Tabs value={tab} onValueChange={(v) => setTab(v as 'mine' | 'team')}>
          <TabsList className="grid w-full grid-cols-2 sm:w-80"><TabsTrigger value="mine">KG của tôi</TabsTrigger><TabsTrigger value="team">KG của phòng</TabsTrigger></TabsList>
          <TabsContent value="mine" className="mt-3 sm:mt-4"><MyOkr month={month} actor={user?.id} /></TabsContent>
          <TabsContent value="team" className="mt-3 sm:mt-4"><TeamOkr month={month} actor={user?.id} canConfirm={can('okr.confirm')} /></TabsContent>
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
  const [closing, setClosing] = useState<OkrObjective | null>(null);
  const [deleting, setDeleting] = useState<OkrObjective | null>(null);
  const focus = useMutation({ mutationFn: (o: OkrObjective) => setObjectiveFocus(o.id, !o.is_focus), onSuccess: refresh, onError: (e) => toast.error(okrErr(e)) });
  const del = useMutation({ mutationFn: deleteObjective, onSuccess: () => { toast.success('Đã xoá KG'); refresh(); }, onError: (e) => toast.error(okrErr(e)) });

  if (q.isPending) return <p className="text-sm text-muted-foreground" aria-busy="true">Đang tải KG…</p>;
  if (q.error) return <p role="alert" className="text-sm text-destructive">Không tải được KG: {okrErr(q.error)} <Button size="sm" variant="outline" onClick={() => q.refetch()}>Thử lại</Button></p>;

  const { objectives, reviews } = q.data;
  const running = objectives.filter((o) => o.status === 'open');
  const thisWeek = weekStart(vnToday());
  const weekKgs = running.filter((o) => inWeek(o, thisWeek));
  const thisWeekState = weekState(thisWeek, weekKgs.map((o) => o.id), asRows(reviews));
  const canCheckin = running.some((o) => kgCheckinWeeks(o.start_date, o.end_date).length > 0);
  const hoursLeft = Math.ceil((weekDeadline(thisWeek).getTime() - Date.now()) / 3600000);
  const remind = weekKgs.length > 0 && thisWeekState === 'upcoming' && hoursLeft <= 72;
  // KF sắp đến hạn (≤ 7 ngày) hoặc đã quá hạn mà chưa đạt.
  const dueSoon = running.flatMap((o) => o.key_results.filter((k) => k.due_date && krPct(k) < 100 && daysUntil(k.due_date) <= 7).map((k) => ({ k, o })))
    .sort((a, b) => a.k.due_date!.localeCompare(b.k.due_date!));

  return (
    <div className={`space-y-3 sm:space-y-4 ${canCheckin ? 'pb-20 md:pb-0' : ''}`}>
      <SummaryCard running={running.length} total={avg(running.map(objPct))} weekState={weekKgs.length ? thisWeekState : null} week={thisWeek} />
      {remind && <p className="flex items-center gap-2 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300"><Clock className="h-4 w-4 shrink-0" />Còn {Math.max(hoursLeft, 0)} giờ đến hạn tự đánh giá tuần (20:00 Chủ nhật).</p>}
      {dueSoon.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 dark:border-amber-900 dark:bg-amber-950/30" aria-label="KF sắp đến hạn">
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Flag className="h-4 w-4 text-amber-600" />Sắp đến hạn</p>
          <ul className="space-y-1.5">{dueSoon.map(({ k, o }) => (
            <li key={k.id} className="flex items-center gap-2 rounded-xl bg-background/80 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1"><span className="block truncate font-medium">{k.title}</span><span className="block truncate text-[11px] text-muted-foreground">{o.title} · {Math.round(krPct(k))}%</span></span>
              <DueChip k={k} />
            </li>
          ))}</ul>
        </section>
      )}

      <div className="flex gap-2">
        <Button className="h-11 flex-1 sm:flex-none" onClick={() => setEditing('new')}><Plus className="mr-1.5 h-4 w-4" />Thêm KG</Button>
        {canCheckin && <Button variant="secondary" className="hidden h-11 md:inline-flex" onClick={() => setCheckin(true)}><CalendarCheck className="mr-1.5 h-4 w-4" />Tự đánh giá tuần</Button>}
      </div>

      {objectives.length === 0 ? (
        <div className="rounded-3xl border border-dashed p-6 text-center sm:p-8">
          <Target className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-medium">Chưa có KG nào chạy trong {monthLabel(month).toLowerCase()}</p>
          <p className="text-sm text-muted-foreground">Mỗi KG có thời gian riêng (2 tuần, 1 tháng, cả quý…), chia thành các KF. KF có thể đặt hạn.</p>
        </div>
      ) : objectives.map((o) => (
        <ObjectiveCard key={o.id} o={o} reviews={reviews} canUpdate={o.status === 'open'} onSaved={refresh}
          onClose={o.status === 'open' ? () => setClosing(o) : undefined}
          actions={o.status === 'open' && <div className="-mr-2 flex shrink-0">
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-pressed={o.is_focus} disabled={focus.isPending}
              aria-label={o.is_focus ? 'Bỏ đánh dấu KG trọng tâm' : 'Đánh dấu KG trọng tâm'} title="KG trọng tâm"
              onClick={() => focus.mutate(o)}><Star className={`h-4 w-4 ${o.is_focus ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} /></Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Sửa KG" onClick={() => setEditing(o)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" aria-label="Xoá KG" disabled={del.isPending} onClick={() => setDeleting(o)}><Trash2 className="h-4 w-4" /></Button>
          </div>} />
      ))}

      {canCheckin && (
        <div className="sticky bottom-0 z-20 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur md:hidden">
          <Button className="h-12 w-full rounded-2xl text-base" onClick={() => setCheckin(true)}>
            <CalendarCheck className="mr-2 h-5 w-5" />{thisWeekState === 'done' || thisWeekState === 'late' ? 'Sửa tự đánh giá tuần' : 'Tự đánh giá tuần này'}
          </Button>
        </div>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(v) => !v && setDeleting(null)}>
        <AlertDialogContent className="max-md:w-[calc(100%-2rem)] max-md:rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá KG này?</AlertDialogTitle>
            <AlertDialogDescription>"{deleting?.title}" và toàn bộ KF, tự đánh giá của nó sẽ bị xoá, không khôi phục được.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="max-md:flex-row max-md:gap-2">
            <AlertDialogCancel className="max-md:mt-0 max-md:flex-1">Huỷ</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90 max-md:flex-1" onClick={() => deleting && del.mutate(deleting.id)}>Xoá</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editing && <ObjectiveDialog month={month} objective={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={refresh} />}
      {checkin && <ReviewDialog objectives={running} reviews={reviews} onClose={() => setCheckin(false)} onSaved={refresh} />}
      {closing && <CloseDialog objective={closing} onClose={() => setClosing(null)} onSaved={refresh} />}
    </div>
  );
}

const STROKE: Record<string, string> = { 'bg-emerald-500': 'stroke-emerald-500', 'bg-amber-500': 'stroke-amber-500', 'bg-red-500': 'stroke-red-500' };

function SummaryCard({ running, total, weekState: ws, week }: { running: number; total: number; weekState: CheckinState | null; week: string }) {
  const tone = total >= 70 ? 'bg-emerald-500' : total >= 40 ? 'bg-amber-500' : 'bg-red-500';
  const W = ws ? STATE_UI[ws] : null;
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
        <p className="font-semibold">{running ? `${running} KG đang chạy` : 'Không có KG đang chạy'}</p>
        <p className="text-muted-foreground">Hoàn thành trung bình</p>
        {W && <p className={`flex items-center gap-1.5 ${W.cls}`}><W.icon className="h-4 w-4" /><span className="truncate">{W.label} · tuần {weekLabel(week)}</span></p>}
      </div>
    </div>
  );
}

function ObjectiveCard({ o, reviews, actions, canUpdate = false, onSaved, onClose, review }: {
  o: OkrObjective; reviews: OkrReview[]; actions?: ReactNode; canUpdate?: boolean; onSaved?: () => void; onClose?: () => void; review?: ReactNode;
}) {
  const [history, setHistory] = useState(false);
  const [updating, setUpdating] = useState<OkrKeyResult | null>(null);
  const rows = reviews.filter((r) => r.objective_id === o.id);
  const last = latestReview(reviews, o.id);
  const pct = objPct(o);
  const elapsed = cycleElapsedPct(o.start_date, o.end_date);
  const ended = daysUntil(o.end_date) < 0;
  return (
    <section className={cn('rounded-3xl border bg-card p-4 sm:p-5', o.is_focus && o.status === 'open' && 'border-amber-400/60 ring-1 ring-amber-400/30', o.status !== 'open' && 'bg-muted/30')}>
      <div className="flex items-center gap-2">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{Math.round(pct)}%</div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">KG</span>
          {o.status !== 'open' && <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', STATUS_CHIP[o.status])}>{o.status === 'confirmed' ? '✓ ' : ''}{KG_STATUS[o.status]}</span>}
          {o.is_focus && <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />Trọng tâm</span>}
          <ConfidenceBadge value={last?.confidence ?? null} />
        </div>
        {actions}
      </div>
      <h3 className="mt-2 font-semibold leading-snug">{o.title}</h3>
      <div className="mt-1.5"><CycleChip o={o} /></div>
      {o.description && <p className="mt-1 text-sm text-muted-foreground">{o.description}</p>}
      {o.review_note && o.status === 'open' && <p className="mt-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm"><strong>Quản lý góp ý:</strong> {o.review_note}</p>}
      <ul className="mt-3 space-y-3.5 sm:mt-4 sm:space-y-4">
        {o.key_results.map((k) => {
          const p = krPct(k);
          return (
            <li key={k.id} className={cn('space-y-1.5', k.is_focus && '-mx-2 rounded-2xl bg-amber-400/5 p-2')}>
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-medium leading-snug"><span className="mr-1.5 rounded bg-blue-100 px-1 py-0.5 align-middle text-[10px] font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-200">KF</span>{k.is_focus && <Star className="mr-1 inline h-3 w-3 fill-amber-400 text-amber-500" />}{k.title}</span>
                <span className="shrink-0 text-sm font-semibold tabular-nums">{p}%</span>
              </div>
              <ProgressBar pct={p} elapsed={k.due_date ? cycleElapsedPct(o.start_date, k.due_date) : elapsed} />
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <p className="min-w-0 text-xs text-muted-foreground tabular-nums">{krLine(k)}{k.final_pct != null && ' · đã chốt'}{CUMULATIVE.has(k.kind) && k.final_pct == null && <span className="ml-1 text-blue-700 dark:text-blue-400">· tự cộng từ 3K</span>}</p>
                <div className="ml-auto flex items-center gap-2">
                  {o.status === 'open' && <DueChip k={k} />}
                  {canUpdate && <button type="button" className="min-h-8 shrink-0 text-xs font-medium text-primary hover:underline" onClick={() => setUpdating(k)}>Cập nhật số</button>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {o.status !== 'open' && o.lesson && <p className="mt-3 text-sm text-muted-foreground"><span className="font-medium text-foreground">Bài học:</span> {o.lesson}</p>}
      {onClose && (
        <Button variant={ended ? 'default' : 'outline'} className="mt-4 h-11 w-full" onClick={onClose}>
          <Lock className="mr-1.5 h-4 w-4" />{ended ? 'KG đã hết hạn — chốt KG' : 'Chốt KG'}
        </Button>
      )}
      {review}
      {rows.length > 0 && (
        <div className="mt-4 border-t pt-3">
          <button type="button" className="min-h-8 text-sm font-medium text-primary hover:underline" onClick={() => setHistory((v) => !v)}>
            {history ? 'Ẩn lịch sử tự đánh giá' : `Xem lịch sử tự đánh giá (${rows.length} tuần)`}
          </button>
          {history && <ReviewHistory rows={rows} />}
        </div>
      )}
      {updating && <KrValueDialog k={updating} onClose={() => setUpdating(null)} onSaved={() => onSaved?.()} />}
    </section>
  );
}

function ReviewNotes({ r }: { r: OkrReview }) {
  return (
    <div className="space-y-0.5 text-muted-foreground">
      {r.done && <p><span className="font-medium text-foreground">Nhận xét:</span> {r.done}</p>}
      {r.blockers && <p><span className="font-medium text-foreground">Vướng:</span> {r.blockers}</p>}
      {r.next_steps && <p><span className="font-medium text-foreground">Tuần tới:</span> {r.next_steps}</p>}
      {r.lead_note && <p className="rounded-lg bg-primary/5 px-2 py-1 text-foreground"><span className="font-medium">Lead:</span> {r.lead_note}</p>}
    </div>
  );
}

function ReviewHistory({ rows }: { rows: OkrReview[] }) {
  return (
    <ol className="mt-3 space-y-3">
      {[...rows].sort((a, b) => b.week_start.localeCompare(a.week_start)).map((r) => (
        <li key={r.id} className="rounded-xl bg-muted/40 p-3 text-sm">
          <p className="flex flex-wrap items-center gap-2 font-medium">Tuần {weekLabel(r.week_start)} <ConfidenceBadge value={r.confidence} />
            {r.is_late && <Badge variant="outline" className="border-amber-500/50 text-amber-700">Nộp muộn</Badge>}
            {r.discussed && <Badge variant="outline" className="border-emerald-500/50 text-emerald-700">Đã trao đổi</Badge>}</p>
          <div className="mt-1"><ReviewNotes r={r} /></div>
        </li>
      ))}
    </ol>
  );
}

function KrValueDialog({ k, onClose, onSaved }: { k: OkrKeyResult; onClose: () => void; onSaved: () => void }) {
  const [v, setV] = useState(String(k.current));
  const [ticks, setTicks] = useState<boolean[]>((k.steps ?? []).map((x) => !!x.d));
  const check = useMutation({
    mutationFn: () => checkKr(k.id, ticks),
    onSuccess: () => { toast.success('Đã cập nhật'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  const save = useMutation({
    mutationFn: (val: number) => setKrValue(k.id, val),
    onSuccess: () => { toast.success('Đã cập nhật số'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={cn('max-w-md', SHEET)}>
        <DialogHeader><DialogTitle className="text-left">{k.title}</DialogTitle>
          <DialogDescription className="text-left">{CUMULATIVE.has(k.kind) ? 'Nhập tổng hiện có của cả KG. Kết quả từ 3K hằng ngày đã tự cộng sẵn — chỉ cần chỉnh khi có kết quả ngoài 3K.' : k.kind === 'checklist' ? 'Tích các bước đã xong.' : 'Chỉ số: nhập số mới nhất (không cộng dồn).'}</DialogDescription></DialogHeader>
        {k.kind === 'checklist' ? <>
          <div className="space-y-1.5">{(k.steps ?? []).map((s, i) => (
            <label key={i} className="flex min-h-11 items-center gap-3 rounded-xl border px-3 text-sm">
              <input type="checkbox" className="h-5 w-5" checked={!!ticks[i]} onChange={(e) => setTicks((t) => t.map((x, j) => (j === i ? e.target.checked : x)))} />
              <span className={ticks[i] ? 'text-muted-foreground line-through' : ''}>{s.t}</span></label>
          ))}</div>
          <DialogFooter><Button className="h-11 w-full sm:w-auto" disabled={check.isPending} onClick={() => check.mutate()}>{check.isPending ? 'Đang lưu…' : 'Lưu'}</Button></DialogFooter>
        </> : k.kind === 'done' ? (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="h-12" disabled={save.isPending} onClick={() => save.mutate(0)}>Chưa xong</Button>
            <Button className="h-12" disabled={save.isPending} onClick={() => save.mutate(1)}>Đã xong</Button>
          </div>
        ) : <>
          <div className="space-y-1.5"><Label htmlFor="kr-val">{CUMULATIVE.has(k.kind) ? 'Tổng hiện có' : 'Số mới nhất'} {k.unit ? `(${k.unit})` : k.kind === 'money' || k.kind === 'budget' ? '(đ)' : k.kind === 'percent' ? '(%)' : k.kind === 'ratio' ? '(x)' : ''}</Label>
            <Input id="kr-val" type="number" inputMode="decimal" min={0} step="any" value={v} onChange={(e) => setV(e.target.value)} className="h-12 text-lg" />
            <p className="text-xs text-muted-foreground">{k.kind === 'max' || k.kind === 'budget' ? 'Tối đa' : 'Mục tiêu'}: {fmtKrValue(k.kind, k.target, k.unit)}</p></div>
          <DialogFooter><Button className="h-11 w-full sm:w-auto" disabled={v.trim() === '' || Number(v) < 0 || save.isPending} onClick={() => save.mutate(Number(v))}>{save.isPending ? 'Đang lưu…' : 'Lưu'}</Button></DialogFooter>
        </>}
      </DialogContent>
    </Dialog>
  );
}

type KrDraft = { id?: string; title: string; kind: OkrKrKind; focus: boolean; start: string; target: string; unit: string; steps: string; due: string };
const emptyKr = (): KrDraft => ({ title: '', kind: 'increase', focus: false, start: '', target: '', unit: '', steps: '', due: '' });
const draftSteps = (k: KrDraft) => k.steps.split('\n').map((x) => x.trim()).filter(Boolean);
const MAX_KRS = 10;
function krDraftError(k: KrDraft): string | null {
  if (!k.title.trim()) return 'Nhập tên KF';
  if (k.kind === 'done') return null;
  if (k.kind === 'checklist') { const n = draftSteps(k).length; return n === 0 ? 'Nhập các bước (mỗi dòng một bước)' : n > 20 ? 'Tối đa 20 bước' : null; }
  if (k.kind !== 'decrease') { const t = Number(k.target); if (k.target === '' || !(t >= 0)) return 'Nhập chỉ tiêu'; return k.kind !== 'max' && t <= 0 ? 'Chỉ tiêu phải lớn hơn 0' : null; }
  const t = Number(k.target), st = KR_KINDS[k.kind].needsStart ? Number(k.start) : 0;
  if (k.target === '' || !(t >= 0)) return 'Nhập mục tiêu';
  if (KR_KINDS[k.kind].needsStart && (k.start === '' || !(st >= 0))) return 'Nhập điểm bắt đầu';
  if (k.kind === 'decrease' ? t >= st : t <= st) return k.kind === 'decrease' ? 'Mục tiêu phải nhỏ hơn điểm bắt đầu' : 'Mục tiêu phải lớn hơn điểm bắt đầu';
  return null;
}


function ObjectiveDialog({ month, objective, onClose, onSaved }: { month: string; objective: OkrObjective | null; onClose: () => void; onSaved: () => void }) {
  const presets = cyclePresets(month);
  const [title, setTitle] = useState(objective?.title ?? '');
  const [description, setDescription] = useState(objective?.description ?? '');
  const [start, setStart] = useState(objective?.start_date ?? presets[0].start);
  const [end, setEnd] = useState(objective?.end_date ?? presets[0].end);
  const [krs, setKrs] = useState<KrDraft[]>(objective?.key_results.map((k) => ({ id: k.id, title: k.title, kind: k.kind, focus: k.is_focus, start: String(k.start_value), target: k.kind === 'done' ? '1' : String(k.target), unit: k.unit, steps: (k.steps ?? []).map((x) => x.t).join('\n'), due: k.due_date ?? '' })) ?? [emptyKr()]);
  const rangeError = !start || !end ? 'Chọn ngày bắt đầu và kết thúc' : end < start ? 'Ngày kết thúc phải sau ngày bắt đầu' : null;
  const dueError = (k: KrDraft) => k.due && !rangeError && (k.due < start || k.due > end) ? 'Hạn phải nằm trong thời gian KG' : null;
  const valid = title.trim() && !rangeError && krs.length > 0 && krs.every((k) => !krDraftError(k) && !dueError(k));
  const save = useMutation({
    mutationFn: () => saveObjective({ id: objective?.id ?? null, start, end, title: title.trim(), description: description.trim(),
      krs: krs.map((k) => ({ id: k.id, title: k.title.trim(), kind: k.kind, focus: k.focus, start: KR_KINDS[k.kind].needsStart ? Number(k.start) : 0,
        target: k.kind === 'done' ? 1 : k.kind === 'checklist' ? draftSteps(k).length : Number(k.target), unit: hasUnit(k.kind) ? k.unit.trim() : '',
        due: k.due || null, ...(k.kind === 'checklist' ? { steps: draftSteps(k) } : {}) })) }),
    onSuccess: () => { toast.success(objective ? 'Đã lưu KG' : 'Đã thêm KG'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  const setKr = (i: number, patch: Partial<KrDraft>) => setKrs((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const [tpl, setTpl] = useState<string | null>(null);
  const [role, setRole] = useState<MktRole>('content');
  const tplObj = MKT_TEMPLATES.find((t) => t.key === tpl) ?? null;
  const applyTemplate = (t: KgTemplate) => {
    setTpl(t.key); setTitle(t.title); setDescription(t.description);
    setKrs(t.krs.map((k) => ({ title: k.title, kind: k.kind, focus: !!k.focus, start: k.start != null ? String(k.start) : '', target: k.kind === 'done' ? '1' : String(k.target ?? ''), unit: k.unit ?? '', steps: (k.steps ?? []).join('\n'), due: '' })));
  };
  const days = !rangeError ? daysUntil(end, start) + 1 : 0;
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className={cn('max-h-[92dvh] max-w-2xl grid-cols-[minmax(0,1fr)] overflow-y-auto', SHEET)}>
        <DialogHeader>
          <DialogTitle className="text-left">{objective ? 'Sửa KG' : 'Thêm KG'}</DialogTitle>
          <DialogDescription className="text-left">KG là mục tiêu lớn, có thời gian riêng. Chia thành các KF; KF nào có hạn thì đặt hạn.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="okr-title">KG – mục tiêu lớn</Label>
            <Input id="okr-title" className="h-11" value={title} maxLength={300} placeholder="VD: Ra mắt dòng men lam mới" onChange={(e) => setTitle(e.target.value)} /></div>

          <div className="space-y-2 rounded-2xl border p-3">
            <Label className="flex items-center gap-1.5"><CalendarRange className="h-4 w-4" />Thời gian KG</Label>
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1">{presets.map((p) => (
              <button key={p.key} type="button" aria-pressed={start === p.start && end === p.end} onClick={() => { setStart(p.start); setEnd(p.end); }}
                className={cn('min-h-9 shrink-0 rounded-full border px-3 text-sm transition', start === p.start && end === p.end ? 'border-primary bg-primary/10 font-semibold text-primary' : 'hover:bg-muted')}>{p.label}</button>
            ))}</div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1"><Label htmlFor="kg-start" className="text-xs text-muted-foreground">Bắt đầu</Label>
                <Input id="kg-start" type="date" className="h-11" value={start} onChange={(e) => setStart(e.target.value)} /></div>
              <div className="space-y-1"><Label htmlFor="kg-end" className="text-xs text-muted-foreground">Kết thúc</Label>
                <Input id="kg-end" type="date" className="h-11" value={end} min={start} onChange={(e) => setEnd(e.target.value)} /></div>
            </div>
            <p className={cn('text-xs', rangeError ? 'text-destructive' : 'text-muted-foreground')}>{rangeError ?? `${days} ngày · có thể vắt qua nhiều tháng`}</p>
          </div>

          <div className="space-y-2">
            <Label>KF – các bước chính · {krs.length}/{MAX_KRS}</Label>
            <datalist id="kg-units">{MKT_UNITS.map((u) => <option key={u} value={u} />)}</datalist>
            {krs.map((k, i) => {
              const meta = KR_KINDS[k.kind];
              const err = (k.title.trim() || k.target || k.start ? krDraftError(k) : null) ?? dueError(k);
              return (
                <div key={k.id ?? `new-${i}`} className="space-y-2 rounded-2xl border p-3">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                    <Input aria-label={`Tên KF ${i + 1}`} className="h-10" value={k.title} maxLength={300} placeholder={meta.example} onChange={(e) => setKr(i, { title: e.target.value })} />
                    <Button variant="ghost" size="icon" className="h-10 w-9 shrink-0" aria-pressed={k.focus} aria-label={k.focus ? `Bỏ đánh dấu trọng tâm KF ${i + 1}` : `Đánh dấu KF ${i + 1} là trọng tâm`}
                      title="KF trọng tâm" onClick={() => setKr(i, { focus: !k.focus })}><Star className={`h-4 w-4 ${k.focus ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'}`} /></Button>
                    <Button variant="ghost" size="icon" className="h-10 w-9 shrink-0" aria-label={`Bỏ KF ${i + 1}`} disabled={krs.length === 1} onClick={() => setKrs((xs) => xs.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
                  </div>
                  <div className="space-y-1" role="radiogroup" aria-label={`Kiểu đo KF ${i + 1}`}>
                    {KIND_GROUPS.map((g) => (
                      <div key={g.label} className="flex flex-wrap gap-1.5">
                        {g.kinds.map((kk) => (
                          <button key={kk} type="button" role="radio" aria-checked={k.kind === kk}
                            className={cn('min-h-9 shrink-0 rounded-full border px-3 text-xs transition', k.kind === kk ? 'border-primary bg-primary/10 font-semibold text-primary' : 'hover:bg-muted')}
                            onClick={() => setKr(i, { kind: kk })}>{KR_KINDS[kk].icon} {KR_KINDS[kk].label}</button>
                        ))}
                      </div>
                    ))}
                    {k.kind === 'decrease' && <p className="text-xs text-muted-foreground">KF cũ đo kiểu “{KR_KINDS.decrease.label}” — nên đổi sang “Chi phí / Không vượt quá”.</p>}
                  </div>
                  {k.kind === 'checklist' && (
                    <Textarea aria-label={`Các bước KF ${i + 1}`} rows={3} value={k.steps} placeholder={'Mỗi dòng một bước, VD:\nBrief\nThiết kế\nDuyệt'} onChange={(e) => setKr(i, { steps: e.target.value })} />
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    {k.kind !== 'done' && k.kind !== 'checklist' && <>
                      {meta.needsStart && <Input aria-label={`Điểm bắt đầu KF ${i + 1}`} className="h-10" type="number" inputMode="decimal" min={0} value={k.start} placeholder="Bắt đầu" onChange={(e) => setKr(i, { start: e.target.value })} />}
                      <Input aria-label={`Mục tiêu KF ${i + 1}`} className="h-10" type="number" inputMode="decimal" min={0} step="any" value={k.target}
                        placeholder={k.kind === 'money' ? 'Chỉ tiêu (đ)' : k.kind === 'budget' ? 'Ngân sách tối đa (đ)' : k.kind === 'percent' ? 'Đạt ít nhất (%)' : k.kind === 'ratio' ? 'Đạt ít nhất (x)' : k.kind === 'max' ? 'Tối đa' : 'Chỉ tiêu'} onChange={(e) => setKr(i, { target: e.target.value })} />
                      {hasUnit(k.kind) && <Input aria-label={`Đơn vị KF ${i + 1}`} className="h-10" list="kg-units" value={k.unit} maxLength={40} placeholder="Đơn vị" onChange={(e) => setKr(i, { unit: e.target.value })} />}
                    </>}
                    <label className="col-span-2 flex items-center gap-2 rounded-xl border px-3 sm:col-span-1">
                      <Flag className="h-4 w-4 shrink-0 text-muted-foreground" /><span className="shrink-0 text-xs text-muted-foreground">Hạn</span>
                      <input type="date" aria-label={`Hạn KF ${i + 1}`} className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" value={k.due} min={start} max={end} onChange={(e) => setKr(i, { due: e.target.value })} />
                      {k.due && <button type="button" className="text-muted-foreground" aria-label={`Bỏ hạn KF ${i + 1}`} onClick={() => setKr(i, { due: '' })}><X className="h-4 w-4" /></button>}
                    </label>
                  </div>
                  <p className={`text-xs ${err ? 'text-destructive' : 'text-muted-foreground'}`}>{err ?? `${meta.hint}. Hạn không bắt buộc.`}</p>
                </div>
              );
            })}
            {krs.length < MAX_KRS && <Button variant="outline" className="h-10 w-full sm:w-auto" onClick={() => setKrs((xs) => [...xs, emptyKr()])}><Plus className="mr-1 h-4 w-4" />Thêm KF</Button>}
            {objective && <p className="text-xs text-muted-foreground">Bỏ một KF sẽ xoá luôn số liệu của KF đó.</p>}
          </div>

          <details className="rounded-2xl border p-3">
            <summary className="cursor-pointer text-sm font-medium">Thêm mô tả{!objective && ' · dùng mẫu KG Marketing'}</summary>
            <div className="mt-3 space-y-3">
              <div className="space-y-1.5"><Label htmlFor="okr-desc">Mô tả (không bắt buộc)</Label>
                <Textarea id="okr-desc" rows={2} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} /></div>
              {!objective && <div className="space-y-2"><Label>Mẫu KG theo vị trí Marketing</Label>
                <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Vị trí Marketing">{MKT_ROLES.map((r) => (
                  <button key={r.key} type="button" role="tab" aria-selected={role === r.key} onClick={() => setRole(r.key)}
                    className={cn('min-h-9 shrink-0 rounded-full border px-3 text-sm transition', role === r.key ? 'border-primary bg-primary font-semibold text-primary-foreground' : 'hover:bg-muted')}>{r.icon} {r.name}</button>
                ))}</div>
                <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">{MKT_TEMPLATES.filter((t) => t.role === role).map((t) => (
                  <button key={t.key} type="button" aria-pressed={tpl === t.key} onClick={() => applyTemplate(t)}
                    className={cn('shrink-0 rounded-2xl border px-3 py-2 text-left text-sm transition', tpl === t.key ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'hover:bg-muted')}>
                    <span className="block font-semibold">{t.icon} {t.name}</span><span className="block text-[11px] text-muted-foreground">{t.krs.length} KF</span></button>
                ))}</div>
                {tplObj && <p className="rounded-xl border border-amber-300/60 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                  Số trong mẫu chỉ là ví dụ — sửa lại theo dự án thực tế. {tplObj.guide}</p>}
                <div className="-mx-1 flex gap-1 overflow-x-auto px-1" aria-label="Chỉ số nhanh cho KF cuối">
                  <span className="shrink-0 self-center text-[11px] text-muted-foreground">KF nhanh:</span>
                  {QUICK_METRICS.map((q) => (
                    <button key={q.label} type="button" className="min-h-8 shrink-0 rounded-full bg-muted px-2.5 text-[11px] font-medium hover:bg-primary/10"
                      onClick={() => setKrs((xs) => {
                        const last = xs[xs.length - 1];
                        const kr = { ...emptyKr(), title: q.title, kind: q.kind, unit: q.unit };
                        return last && !last.title.trim() ? [...xs.slice(0, -1), kr] : xs.length < MAX_KRS ? [...xs, kr] : xs;
                      })}>{q.label}</button>
                  ))}
                </div>
              </div>}
            </div>
          </details>
        </div>
        <DialogFooter className={STICKY_FOOTER}><Button variant="outline" className="h-11 max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="h-11 max-md:flex-[2]" disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang lưu…' : 'Lưu KG'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type ReviewDraft = { confidence: OkrConfidence | ''; done: string; blockers: string; next: string };
/** Tự đánh giá tuần: mỗi KG đang mở có chạy trong tuần đó một bản. */
function ReviewDialog({ objectives, reviews, onClose, onSaved }: { objectives: OkrObjective[]; reviews: OkrReview[]; onClose: () => void; onSaved: () => void }) {
  const weeks = [...new Set(objectives.flatMap((o) => kgCheckinWeeks(o.start_date, o.end_date)))].sort().reverse();
  const [week, setWeek] = useState(weeks[0]);
  const kgs = objectives.filter((o) => inWeek(o, week));
  const initial = (w: string) => Object.fromEntries(objectives.map((o) => {
    const r = reviews.find((x) => x.objective_id === o.id && x.week_start === w);
    return [o.id, { confidence: r?.confidence ?? '', done: r?.done ?? '', blockers: r?.blockers ?? '', next: r?.next_steps ?? '' } as ReviewDraft];
  }));
  const [vals, setVals] = useState<Record<string, ReviewDraft>>(() => initial(weeks[0]));
  const late = Date.now() > weekDeadline(week).getTime();
  const valid = kgs.length > 0 && kgs.every((o) => vals[o.id]?.confidence && vals[o.id]?.done.trim());
  const set = (id: string, patch: Partial<ReviewDraft>) => setVals((x) => ({ ...x, [id]: { ...x[id], ...patch } }));
  const save = useMutation({
    mutationFn: async () => {
      for (const o of kgs) {
        const d = vals[o.id];
        await saveReview({ objectiveId: o.id, week, confidence: d.confidence as OkrConfidence, done: d.done, blockers: d.blockers, next: d.next });
      }
    },
    onSuccess: () => { toast.success(late ? 'Đã gửi tự đánh giá (nộp muộn)' : 'Đã gửi tự đánh giá tuần'); onSaved(); onClose(); },
    onError: (e) => { toast.error(okrErr(e)); onSaved(); },
  });
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className={cn('max-h-[92dvh] max-w-2xl overflow-y-auto', SHEET)}>
        <DialogHeader>
          <DialogTitle className="text-left">Tự đánh giá tuần</DialogTitle>
          <DialogDescription className="text-left">Số liệu KF tự lấy từ 3K hằng ngày — chỉ cần chọn mức tự tin và nhận xét từng KG. Hạn 20:00 Chủ nhật.</DialogDescription>
        </DialogHeader>
        {weeks.length > 1 && (
          <div className="grid grid-cols-2 gap-2">{weeks.map((w) => <Button key={w} variant={w === week ? 'default' : 'outline'} className="h-10" onClick={() => { setWeek(w); setVals(initial(w)); }}>Tuần {weekLabel(w)}</Button>)}</div>
        )}
        {late && <p className="rounded-lg bg-amber-500/10 p-2 text-sm text-amber-700">Tuần này đã quá hạn 20:00 Chủ nhật — sẽ ghi nhận là nộp muộn.</p>}
        <div className="space-y-4">
          {kgs.map((o) => (
            <div key={o.id} className="space-y-3 rounded-2xl border p-3">
              <div className="flex items-start justify-between gap-2"><p className="font-semibold leading-snug">{o.title}</p><span className="shrink-0 text-sm font-semibold tabular-nums">{Math.round(objPct(o))}%</span></div>
              <ul className="space-y-1 text-xs text-muted-foreground">{o.key_results.map((k) => <li key={k.id} className="flex justify-between gap-2"><span className="truncate">{k.title}</span><span className="shrink-0 tabular-nums">{krLine(k)}</span></li>)}</ul>
              <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={`Mức tự tin: ${o.title}`}>
                {(Object.keys(CONFIDENCE) as OkrConfidence[]).map((c) => (
                  <button key={c} type="button" role="radio" aria-checked={vals[o.id]?.confidence === c}
                    className={cn('flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 text-sm transition', vals[o.id]?.confidence === c ? 'border-foreground bg-foreground/5 font-medium' : 'hover:bg-muted')}
                    onClick={() => set(o.id, { confidence: c })}><span className={`h-2.5 w-2.5 shrink-0 rounded-full ${CONFIDENCE[c].dot}`} />{CONFIDENCE[c].label}</button>
                ))}
              </div>
              <div className="space-y-1.5"><Label htmlFor={`rv-done-${o.id}`}>Tuần qua làm được gì?</Label><Textarea id={`rv-done-${o.id}`} rows={2} maxLength={2000} value={vals[o.id]?.done ?? ''} onChange={(e) => set(o.id, { done: e.target.value })} /></div>
              <details>
                <summary className="cursor-pointer text-sm text-muted-foreground">Vướng gì · tuần tới làm gì (không bắt buộc)</summary>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5"><Label htmlFor={`rv-block-${o.id}`}>Đang vướng gì</Label><Textarea id={`rv-block-${o.id}`} rows={2} maxLength={2000} value={vals[o.id]?.blockers ?? ''} onChange={(e) => set(o.id, { blockers: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label htmlFor={`rv-next-${o.id}`}>Tuần tới tập trung gì</Label><Textarea id={`rv-next-${o.id}`} rows={2} maxLength={2000} value={vals[o.id]?.next ?? ''} onChange={(e) => set(o.id, { next: e.target.value })} /></div>
                </div>
              </details>
            </div>
          ))}
          {kgs.length === 0 && <p className="text-sm text-muted-foreground">Không có KG nào chạy trong tuần này.</p>}
        </div>
        <DialogFooter className={STICKY_FOOTER}><Button variant="outline" className="h-11 max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="h-11 max-md:flex-[2]" disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang gửi…' : 'Gửi tự đánh giá'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseDialog({ objective, onClose, onSaved }: { objective: OkrObjective; onClose: () => void; onSaved: () => void }) {
  const [lesson, setLesson] = useState('');
  const save = useMutation({
    mutationFn: () => closeKg(objective.id, lesson.trim()),
    onSuccess: () => { toast.success('Đã chốt KG, chờ quản lý xác nhận'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className={cn('max-h-[92dvh] max-w-lg overflow-y-auto', SHEET)}>
        <DialogHeader>
          <DialogTitle className="text-left">Chốt KG</DialogTitle>
          <DialogDescription className="text-left">“{objective.title}” · {cycleLabel(objective.start_date, objective.end_date)}. Sau khi chốt không sửa được nữa, chờ quản lý xác nhận.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-1.5 text-sm">
          {objective.key_results.map((k) => <li key={k.id} className="flex justify-between gap-2"><span className="min-w-0">{k.title}</span><strong className="tabular-nums">{krPct(k)}%</strong></li>)}
          <li className="flex justify-between gap-2 border-t pt-1.5 font-semibold"><span>Cả KG</span><span className="tabular-nums">{objPct(objective)}%</span></li>
        </ul>
        <div className="space-y-1.5"><Label htmlFor="okr-lesson">Bài học rút ra</Label>
          <Textarea id="okr-lesson" rows={3} maxLength={4000} value={lesson} placeholder="Điều gì hiệu quả, điều gì cần làm khác lần sau?" onChange={(e) => setLesson(e.target.value)} /></div>
        <DialogFooter className={STICKY_FOOTER}><Button variant="outline" className="h-11 max-md:flex-1" onClick={onClose}>Huỷ</Button><Button className="h-11 max-md:flex-[2]" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang chốt…' : 'Chốt KG'}</Button></DialogFooter>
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
    const ids = new Set(q.data.objectives.map((o) => o.user_id));
    return [...ids].map((id) => {
      const objectives = q.data.objectives.filter((o) => o.user_id === id);
      const rv = q.data.reviews.filter((r) => r.user_id === id);
      return {
        id, name: users.find((u) => u.id === id)?.fullName ?? 'Nhân viên', objectives,
        pct: avg(objectives.map(objPct)), offTrack: objectives.filter((o) => { const l = latestReview(rv, o.id); return o.status === 'open' && l && l.confidence !== 'on_track'; }).length,
        overdue: objectives.filter((o) => o.status === 'open' && o.key_results.some((k) => k.due_date && krPct(k) < 100 && daysUntil(k.due_date) < 0)).length,
        pending: objectives.filter((o) => o.status === 'closed').length,
        weekStates: weeks.map((w) => weekState(w, objectives.filter((o) => inWeek(o, w)).map((o) => o.id), asRows(rv))),
      };
    }).sort((a, b) => b.pending - a.pending || a.name.localeCompare(b.name, 'vi'));
  }, [q.data, users, weeks]);

  if (q.isPending) return <p className="text-sm text-muted-foreground" aria-busy="true">Đang tải KG của phòng…</p>;
  if (q.error) return <p role="alert" className="text-sm text-destructive">Không tải được KG: {okrErr(q.error)} <Button size="sm" variant="outline" onClick={() => q.refetch()}>Thử lại</Button></p>;
  if (rows.length === 0) return <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Chưa ai có KG chạy trong {monthLabel(month).toLowerCase()}.</p>;
  const viewRow = rows.find((r) => r.id === viewing);
  const Tags = ({ r }: { r: (typeof rows)[number] }) => <>
    {r.pending > 0 && <Badge className="bg-amber-500 hover:bg-amber-500">{r.pending} chờ xác nhận</Badge>}
    {r.overdue > 0 && <Badge variant="destructive">{r.overdue} KG có KF quá hạn</Badge>}
    {r.offTrack > 0 && <Badge variant="outline" className="border-red-500/50 text-red-700">{r.offTrack} KG có rủi ro</Badge>}
  </>;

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
                <span className="text-sm font-semibold tabular-nums">{Math.round(r.pct)}% · {r.objectives.length} KG</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex gap-1.5" aria-label="Tự đánh giá theo tuần">
                  {r.weekStates.map((s, i) => { const I = STATE_UI[s].icon; return <I key={weeks[i]} aria-label={`${weekLabel(weeks[i])}: ${STATE_UI[s].label}`} className={`h-4 w-4 ${STATE_UI[s].cls}`} />; })}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5"><Tags r={r} /></div>
            </button>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-2xl border md:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr><th className="p-3 font-medium">Nhân viên</th><th className="p-3 font-medium">KG</th><th className="p-3 font-medium">Hoàn thành</th>
              {weeks.map((w) => <th key={w} className="p-3 text-center font-medium">{weekLabel(w).split(' – ')[0]}</th>)}
              <th className="p-3 font-medium">Cần chú ý</th><th className="p-3" /></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-3 font-medium">{r.name}</td>
                <td className="p-3 tabular-nums">{r.objectives.length}</td>
                <td className="p-3 tabular-nums">{Math.round(r.pct)}%</td>
                {r.weekStates.map((s, i) => { const I = STATE_UI[s].icon; return <td key={weeks[i]} className="p-3 text-center"><I aria-label={STATE_UI[s].label} className={`mx-auto h-4 w-4 ${STATE_UI[s].cls}`} /></td>; })}
                <td className="p-3"><div className="flex flex-wrap gap-1"><Tags r={r} /></div></td>
                <td className="p-3 text-right"><Button size="sm" variant="outline" onClick={() => setViewing(r.id)}>Xem</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Sheet open={!!viewRow} onOpenChange={(v) => !v && setViewing(null)}>
        <SheetContent className="w-full overflow-y-auto p-4 sm:max-w-xl sm:p-6">
          {viewRow && q.data && <MemberDetail month={month} row={viewRow} data={q.data} canConfirm={canConfirm} actor={actor} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function MemberDetail({ month, row, data, canConfirm, actor }: {
  month: string; row: { id: string; name: string; objectives: OkrObjective[] }; data: OkrMonthData; canConfirm: boolean; actor: string | undefined;
}) {
  return (
    <div className="space-y-4">
      <SheetHeader><SheetTitle className="text-left">{row.name} · {monthLabel(month)}</SheetTitle></SheetHeader>
      <LeadReviews objectives={row.objectives.filter((o) => o.status === 'open')} reviews={data.reviews.filter((r) => r.user_id === row.id)} actor={actor} />
      {row.objectives.map((o) => <ObjectiveCard key={o.id} o={o} reviews={data.reviews}
        review={canConfirm && o.status === 'closed' ? <ConfirmBox o={o} actor={actor} /> : undefined} />)}
    </div>
  );
}

/** Quản lý xác nhận (khoá) hoặc trả lại một KG nhân viên đã chốt. */
function ConfirmBox({ o, actor }: { o: OkrObjective; actor: string | undefined }) {
  const qc = useQueryClient();
  const [note, setNote] = useState('');
  const review = useMutation({
    mutationFn: (approve: boolean) => reviewKg(o.id, approve, note.trim()),
    onSuccess: (_d, approve) => { toast.success(approve ? 'Đã xác nhận KG' : 'Đã trả lại cho nhân viên'); qc.invalidateQueries({ queryKey: okrKeys.all(actor) }); },
    onError: (e) => toast.error(okrErr(e)),
  });
  return (
    <div className="mt-4 space-y-2 rounded-2xl border border-amber-300/60 bg-amber-50/60 p-3 dark:border-amber-900 dark:bg-amber-950/30">
      <Label htmlFor={`kg-review-${o.id}`}>Góp ý (không bắt buộc)</Label>
      <Textarea id={`kg-review-${o.id}`} rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-11" disabled={review.isPending} onClick={() => review.mutate(false)}>Trả lại để sửa</Button>
        <Button className="h-11" disabled={review.isPending} onClick={() => review.mutate(true)}><CheckCircle2 className="mr-1.5 h-4 w-4" />Xác nhận</Button>
      </div>
    </div>
  );
}

/** Sáng thứ 2: lead xem tự đánh giá của nhân viên, ghi nhận xét và tích "Đã trao đổi" nếu có ngồi cùng (không bắt buộc). */
function LeadReviews({ objectives, reviews, actor }: { objectives: OkrObjective[]; reviews: OkrReview[]; actor: string | undefined }) {
  const weeks = [...new Set(reviews.map((r) => r.week_start))].sort().reverse();
  const [week, setWeek] = useState(weeks[0]);
  if (!weeks.length) return <p className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">Chưa có tự đánh giá tuần nào.</p>;
  const w = week ?? weeks[0];
  return (
    <div className="space-y-3 rounded-2xl border bg-muted/30 p-3">
      <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold">Check-in tuần</p>
        {weeks.slice(0, 4).map((x) => <Button key={x} size="sm" variant={x === w ? 'default' : 'outline'} onClick={() => setWeek(x)}>{weekLabel(x).split(' – ')[0]}</Button>)}</div>
      {objectives.map((o) => { const r = reviews.find((x) => x.objective_id === o.id && x.week_start === w); return (
        <div key={o.id} className="space-y-2 rounded-xl border bg-card p-3 text-sm">
          <p className="font-medium">{o.title}</p>
          {r ? <><div className="flex flex-wrap items-center gap-2"><ConfidenceBadge value={r.confidence} />{r.is_late && <Badge variant="outline" className="border-amber-500/50 text-amber-700">Nộp muộn</Badge>}</div>
            <ReviewNotes r={{ ...r, lead_note: null }} /><LeadBox r={r} actor={actor} /></>
            : <p className="text-muted-foreground">Chưa tự đánh giá tuần này.</p>}
        </div>
      ); })}
    </div>
  );
}

function LeadBox({ r, actor }: { r: OkrReview; actor: string | undefined }) {
  const qc = useQueryClient();
  const [note, setNote] = useState(r.lead_note ?? '');
  const [discussed, setDiscussed] = useState(r.discussed);
  const save = useMutation({
    mutationFn: () => leadReview(r.id, note, discussed),
    onSuccess: () => { toast.success('Đã lưu nhận xét'); qc.invalidateQueries({ queryKey: okrKeys.all(actor) }); },
    onError: (e) => toast.error(okrErr(e)),
  });
  return (
    <div className="space-y-2 border-t pt-2">
      <Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nhận xét / chỉ đạo của lead (không bắt buộc)" aria-label="Nhận xét của lead" />
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={discussed} onChange={(e) => setDiscussed(e.target.checked)} />Đã ngồi trao đổi</label>
        <Button size="sm" disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
      </div>
    </div>
  );
}
