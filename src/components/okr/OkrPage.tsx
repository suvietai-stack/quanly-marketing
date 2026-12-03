import { useMemo, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, CalendarCheck, Lock, CheckCircle2, AlertCircle, Clock, Circle, Target, X } from 'lucide-react';
import { PageHeader } from '@/components/AppShell';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAuth, useCurrentUser } from '@/lib/auth';
import {
  CONFIDENCE, MONTH_STATUS, addMonths, checkinWeeks, monthElapsedPct, monthLabel, monthStart, progressPct, vnToday,
  weekLabel, weekStart, weekState, weeksOfMonth, weekDeadline, type CheckinState, type OkrConfidence,
} from '@/lib/okr/logic';
import {
  closeMonth, deleteObjective, okrErr, okrKeys, readOkrMonth, reviewMonth, saveCheckin, saveObjective,
  type OkrCheckin, type OkrKeyResult, type OkrMonth, type OkrMonthData, type OkrObjective,
} from '@/lib/okr/api';

const fmtNum = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);
const krPct = (k: OkrKeyResult) => k.final_pct ?? progressPct(k.current, k.target);
const objPct = (o: OkrObjective) => avg(o.key_results.map(krPct));

function barTone(pct: number, elapsed: number) {
  if (pct >= elapsed - 5) return 'bg-emerald-500';
  if (pct >= elapsed - 20) return 'bg-amber-500';
  return 'bg-red-500';
}

function ProgressBar({ pct, elapsed }: { pct: number; elapsed: number }) {
  return (
    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all ${barTone(pct, elapsed)}`} style={{ width: `${pct}%` }} />
      <div className="absolute inset-y-0 w-0.5 bg-foreground/40" style={{ left: `${elapsed}%` }} title={`Thời gian đã qua: ${elapsed}%`} />
    </div>
  );
}

function ConfidenceBadge({ value }: { value: OkrConfidence | null }) {
  if (!value) return <Badge variant="outline" className="text-muted-foreground">Chưa check-in</Badge>;
  const c = CONFIDENCE[value];
  return <Badge variant="outline" className={`gap-1.5 ${c.badge}`}><span className={`h-2 w-2 rounded-full ${c.dot}`} />{c.label}</Badge>;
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
      <span className="min-w-28 text-center text-sm font-semibold">{monthLabel(month)}</span>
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
    <div className="mx-auto max-w-5xl space-y-5">
      <PageHeader title="Mục tiêu OKR" description="Đặt mục tiêu theo tháng · check-in mỗi tuần trước 20:00 Chủ nhật · chốt cuối tháng."
        actions={<MonthSwitcher month={month} onChange={setMonth} />} />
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

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Hoàn thành trung bình" value={`${avg(objectives.map(objPct))}%`} hint={`Thời gian tháng đã qua ${elapsed}%`} />
        <Stat label="Trạng thái tháng" value={MONTH_STATUS[status]} hint={info?.review_note ? `Góp ý: ${info.review_note}` : undefined} />
        <Stat label="Check-in tuần này" value={STATE_UI[thisWeekState].label}
          hint={`${weekLabel(thisWeek)} · hạn ${weekDeadline(thisWeek).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', weekday: 'short' })}`} />
      </div>

      {open && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setEditing('new')}><Plus className="mr-1.5 h-4 w-4" />Thêm mục tiêu</Button>
          {allKrs.length > 0 && weeks.length > 0 && <Button variant="secondary" onClick={() => setCheckin(true)}><CalendarCheck className="mr-1.5 h-4 w-4" />Check-in tuần</Button>}
          {objectives.length > 0 && <Button variant="outline" className="sm:ml-auto" onClick={() => setClosing(true)}><Lock className="mr-1.5 h-4 w-4" />Chốt tháng</Button>}
        </div>
      )}
      {!open && <p className="flex items-center gap-2 rounded-xl border bg-muted/40 p-3 text-sm"><Lock className="h-4 w-4" />OKR {monthLabel(month).toLowerCase()} đã chốt, chỉ xem.{info?.lesson && <span className="text-muted-foreground"> Bài học: {info.lesson}</span>}</p>}

      {objectives.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center">
          <Target className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
          <p className="font-medium">Chưa có mục tiêu cho {monthLabel(month).toLowerCase()}</p>
          <p className="text-sm text-muted-foreground">Đặt 1–3 mục tiêu, mỗi mục tiêu 1–5 kết quả then chốt đo được bằng số.</p>
        </div>
      ) : objectives.map((o) => (
        <ObjectiveCard key={o.id} o={o} checkins={checkins} elapsed={elapsed}
          actions={open && <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Sửa mục tiêu" onClick={() => setEditing(o)}><Pencil className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" aria-label="Xoá mục tiêu" disabled={del.isPending}
              onClick={() => { if (window.confirm(`Xoá mục tiêu "${o.title}" và toàn bộ check-in của nó?`)) del.mutate(o.id); }}><Trash2 className="h-4 w-4" /></Button>
          </div>} />
      ))}

      {editing && <ObjectiveDialog month={month} objective={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={refresh} />}
      {checkin && <CheckinDialog objectives={objectives} checkins={checkins} weeks={weeks} onClose={() => setCheckin(false)} onSaved={refresh} />}
      {closing && <CloseDialog month={month} objectives={objectives} onClose={() => setClosing(false)} onSaved={refresh} />}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ObjectiveCard({ o, checkins, elapsed, actions }: { o: OkrObjective; checkins: OkrCheckin[]; elapsed: number; actions?: ReactNode }) {
  const [history, setHistory] = useState(false);
  const krIds = new Set(o.key_results.map((k) => k.id));
  const rows = checkins.filter((c) => krIds.has(c.kr_id));
  const pct = objPct(o);
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">{Math.round(pct)}%</div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug">{o.title}</h3>
          {o.description && <p className="mt-0.5 text-sm text-muted-foreground">{o.description}</p>}
        </div>
        {actions}
      </div>
      <ul className="mt-4 space-y-4">
        {o.key_results.map((k) => {
          const p = krPct(k);
          return (
            <li key={k.id} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">{k.title}</span>
                <ConfidenceBadge value={k.confidence} />
              </div>
              <ProgressBar pct={p} elapsed={elapsed} />
              <p className="text-xs text-muted-foreground">{fmtNum(k.current)} / {fmtNum(k.target)} {k.unit} · <strong className="text-foreground">{p}%</strong>{k.final_pct != null && ' (đã chốt)'}</p>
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
                <li key={r.id} className="flex flex-wrap items-center gap-2"><span className={`h-2 w-2 rounded-full ${CONFIDENCE[r.confidence].dot}`} />{k.title}: <strong>{fmtNum(r.value)}</strong>/{fmtNum(k.target)} {k.unit}</li>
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

type KrDraft = { id?: string; title: string; target: string; unit: string };

function ObjectiveDialog({ month, objective, onClose, onSaved }: { month: string; objective: OkrObjective | null; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(objective?.title ?? '');
  const [description, setDescription] = useState(objective?.description ?? '');
  const [krs, setKrs] = useState<KrDraft[]>(objective?.key_results.map((k) => ({ id: k.id, title: k.title, target: String(k.target), unit: k.unit })) ?? [{ title: '', target: '', unit: '' }]);
  const valid = title.trim() && krs.length > 0 && krs.every((k) => k.title.trim() && Number(k.target) > 0);
  const save = useMutation({
    mutationFn: () => saveObjective({ id: objective?.id ?? null, month, title: title.trim(), description: description.trim(),
      krs: krs.map((k) => ({ id: k.id, title: k.title.trim(), target: Number(k.target), unit: k.unit.trim() })) }),
    onSuccess: () => { toast.success(objective ? 'Đã lưu mục tiêu' : 'Đã thêm mục tiêu'); onSaved(); onClose(); },
    onError: (e) => toast.error(okrErr(e)),
  });
  const setKr = (i: number, patch: Partial<KrDraft>) => setKrs((xs) => xs.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{objective ? 'Sửa mục tiêu' : 'Thêm mục tiêu'} · {monthLabel(month)}</DialogTitle>
          <DialogDescription>Mục tiêu (O) là điều bạn muốn đạt. Kết quả then chốt (KR) là con số chứng minh bạn đã đạt.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="okr-title">Mục tiêu</Label>
            <Input id="okr-title" value={title} maxLength={300} placeholder="VD: Website thành kênh ra khách chính" onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="okr-desc">Mô tả (không bắt buộc)</Label>
            <Textarea id="okr-desc" rows={2} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="space-y-2">
            <Label>Kết quả then chốt (1–5)</Label>
            {krs.map((k, i) => (
              <div key={k.id ?? `new-${i}`} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_7rem_6rem_auto]">
                <Input aria-label={`Tên KR ${i + 1}`} value={k.title} maxLength={300} placeholder="VD: Lead từ website" className="col-span-2 sm:col-span-1" onChange={(e) => setKr(i, { title: e.target.value })} />
                <Input aria-label={`Chỉ tiêu KR ${i + 1}`} type="number" inputMode="decimal" min={0} value={k.target} placeholder="Chỉ tiêu" onChange={(e) => setKr(i, { target: e.target.value })} />
                <Input aria-label={`Đơn vị KR ${i + 1}`} value={k.unit} maxLength={40} placeholder="Đơn vị" onChange={(e) => setKr(i, { unit: e.target.value })} />
                <Button variant="ghost" size="icon" aria-label={`Bỏ KR ${i + 1}`} disabled={krs.length === 1} onClick={() => setKrs((xs) => xs.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
              </div>
            ))}
            {krs.length < 5 && <Button variant="outline" size="sm" onClick={() => setKrs((xs) => [...xs, { title: '', target: '', unit: '' }])}><Plus className="mr-1 h-4 w-4" />Thêm KR</Button>}
            {objective && <p className="text-xs text-muted-foreground">Bỏ một KR sẽ xoá luôn các check-in của KR đó.</p>}
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Huỷ</Button><Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang lưu…' : 'Lưu mục tiêu'}</Button></DialogFooter>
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
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Check-in tuần</DialogTitle>
          <DialogDescription>Cập nhật số đã đạt (cộng dồn từ đầu tháng) và mức tự tin cho từng KR. Hạn: 20:00 Chủ nhật.</DialogDescription>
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
                    <span className="flex items-center gap-1.5 text-sm"><Input aria-label={`Đã đạt: ${k.title}`} type="number" inputMode="decimal" min={0} className="h-9 w-24"
                      value={vals[k.id]?.value ?? ''} onChange={(e) => setVals((v) => ({ ...v, [k.id]: { ...v[k.id], value: e.target.value } }))} />/ {fmtNum(k.target)} {k.unit}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Mức tự tin: ${k.title}`}>
                    {(Object.keys(CONFIDENCE) as OkrConfidence[]).map((c) => (
                      <button key={c} type="button" role="radio" aria-checked={vals[k.id]?.confidence === c}
                        className={`flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition ${vals[k.id]?.confidence === c ? 'border-foreground bg-foreground/5 font-medium' : 'hover:bg-muted'}`}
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
        <DialogFooter><Button variant="outline" onClick={onClose}>Huỷ</Button><Button disabled={!valid || save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang gửi…' : 'Gửi check-in'}</Button></DialogFooter>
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Chốt OKR {monthLabel(month).toLowerCase()}</DialogTitle>
          <DialogDescription>Sau khi chốt, bạn không sửa hay check-in được nữa. Kết quả tính theo số đã đạt / chỉ tiêu (tối đa 100%).</DialogDescription>
        </DialogHeader>
        <ul className="space-y-1 text-sm">
          {objectives.flatMap((o) => o.key_results).map((k) => <li key={k.id} className="flex justify-between gap-2"><span>{k.title}</span><strong>{progressPct(k.current, k.target)}%</strong></li>)}
        </ul>
        <div className="space-y-1.5"><Label htmlFor="okr-lesson">Bài học rút ra</Label>
          <Textarea id="okr-lesson" rows={3} maxLength={4000} value={lesson} placeholder="Điều gì hiệu quả, điều gì cần làm khác tháng sau?" onChange={(e) => setLesson(e.target.value)} /></div>
        <DialogFooter><Button variant="outline" onClick={onClose}>Huỷ</Button><Button disabled={save.isPending} onClick={() => save.mutate()}>{save.isPending ? 'Đang chốt…' : 'Chốt tháng'}</Button></DialogFooter>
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
      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
        {(Object.keys(STATE_UI) as CheckinState[]).map((s) => { const I = STATE_UI[s].icon; return <span key={s} className="flex items-center gap-1"><I className={`h-3.5 w-3.5 ${STATE_UI[s].cls}`} />{STATE_UI[s].label}</span>; })}
      </div>
      <div className="overflow-x-auto rounded-2xl border">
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
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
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
