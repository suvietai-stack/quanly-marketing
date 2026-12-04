import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowRightLeft, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Circle, Clock, Flag, Lock, Pencil, Plus, Star, Trash2, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { DUE_TONE, addDays, daysUntil, dueInfo, fmtDay, vnToday } from '@/lib/okr/logic';
import { carryItems, checkItem, closeDay, deleteItem, k3dErr, k3dKeys, readDay, reopenDay, saveItem, updateItem, type K3dDay, type K3dItem, type K3dKf, isMarketing } from '@/lib/k3d/api';
import { CLOSE_STATE, CUMULATIVE_KINDS, ITEM_STATUS, KINDS, KIND_GROUPS, KIND_ORDER, MKT_EXAMPLES, QUICK_METRICS, fmtValue, PLAN_STATE, PRIORITIES, PRIORITY_ORDER, UNIT_SUGGESTIONS, closeState, dayLabel, hasUnit, itemStatus, needsStart, planState, resultText, sortItems, targetText, vnTime, type K3dKind, type K3dPriority } from '@/lib/k3d/logic';
import { MyMonth } from './K3Month';
import { K3Guide, useGuideOnce } from './K3Guide';
import { SHEET } from './sheet';

export { SHEET };

/** 3K của tôi: danh sách việc theo ngày. */
/** marketing: 3K của Khối Marketing — thêm cách đo Digital Marketing, chỉ số nhanh. Bộ phận khác giữ form cũ. */
export function K3Daily({ marketing: mktProp = false }: { marketing?: boolean }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const mq = useQuery({ queryKey: ['k3d-is-mkt', uid], queryFn: isMarketing, enabled: !!uid && !mktProp, staleTime: 10 * 60_000 });
  const marketing = mktProp || mq.data === true;
  const qc = useQueryClient();
  const today = vnToday();
  const [date, setDate] = useState(today);
  const q = useQuery({ queryKey: k3dKeys.day(uid, uid, date), queryFn: () => readDay(null, date), enabled: !!uid, staleTime: 15_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['k3d-day', uid] });
  const [form, setForm] = useState<K3dItem | 'new' | null>(null);
  const [presetKr, setPresetKr] = useState<string | null>(null);
  const [upd, setUpd] = useState<K3dItem | null>(null);
  const [closing, setClosing] = useState(false);
  const [carrying, setCarrying] = useState(false);
  const [guide, setGuide] = useGuideOnce(uid);
  const day = q.data;
  const closed = !!day?.closed_at;
  const editable = !!day && !closed;
  const canAdd = editable && date >= today && date <= addDays(today, 1);
  const reopen = useMutation({ mutationFn: () => reopenDay(date), onSuccess: () => { toast.success('Đã mở lại ngày'); void refresh(); }, onError: (e) => toast.error(k3dErr(e)) });

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1"><DateNav date={date} today={today} min={addDays(today, -7)} max={addDays(today, 1)} onChange={setDate} /></div>
        <Button variant="outline" className="h-auto shrink-0 rounded-2xl px-3 text-xs" onClick={() => setGuide(true)} aria-label="Hướng dẫn 3K"><BookOpen className="h-4 w-4 sm:mr-1" /><span className="max-sm:sr-only">3K là gì?</span></Button>
      </div>
      {q.isPending && <p className="py-8 text-center text-sm text-muted-foreground">Đang tải 3K…</p>}
      {q.error && <div role="alert" className="rounded-xl border p-4 text-sm text-destructive">{k3dErr(q.error)} <Button variant="outline" size="sm" onClick={() => q.refetch()}>Thử lại</Button></div>}
      {day && <>
        <DayStatus day={day} />
        {date === today && day.carry.length > 0 && !closed && (
          <button type="button" onClick={() => setCarrying(true)} className="flex w-full items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-left text-sm text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100">
            <ArrowRightLeft className="h-5 w-5 shrink-0" />
            <span className="flex-1"><b>{day.carry.length} việc chưa xong</b> từ hôm trước</span>
            <span className="font-semibold">Chuyển sang hôm nay</span>
          </button>
        )}
        {canAdd && date === today && <DueSoon krs={day.krs} linked={new Set(day.items.map((i) => i.kr_id).filter(Boolean) as string[])} today={today}
          onPick={(id) => { setPresetKr(id); setForm('new'); }} />}
        {editable && date === today && day.items.length > 0 && !day.items.some((i) => i.priority === 'focus') && (
          <p className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-xs text-violet-800 dark:bg-violet-950 dark:text-violet-200"><Star className="h-4 w-4" />Chưa có việc ⭐ Trọng tâm — chọn 1–3 việc quan trọng nhất hôm nay.</p>
        )}
        <ItemList items={day.items} onPick={(i) => (editable ? (i.work_date > today ? setForm(i) : setUpd(i)) : undefined)} />
        {!day.items.length && <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          {canAdd ? <>Chưa có việc nào. Lập kế hoạch trước <b>{vnTime(day.plan_due)}</b> — qua giờ này chưa lập sẽ tính <b>Không lập kế hoạch</b>.</> : 'Ngày này không có việc.'}
        </div>}
        <div className="sticky bottom-0 z-30 -mx-1 flex gap-2 rounded-2xl border bg-background/95 p-2 shadow-lg backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {closed ? <>
            <div className="flex flex-1 items-center gap-2 text-sm text-muted-foreground"><Lock className="h-4 w-4" />Đã chốt sổ lúc {vnTime(day.closed_at!)}</div>
            {Date.now() <= Date.parse(day.close_due) && <Button variant="outline" onClick={() => reopen.mutate()} disabled={reopen.isPending}><Unlock className="mr-1 h-4 w-4" />Mở lại</Button>}
          </> : <>
            {canAdd && <Button className="h-11 flex-1 md:flex-none" onClick={() => { setPresetKr(null); setForm('new'); }}><Plus className="mr-1 h-4 w-4" />Thêm việc</Button>}
            {date <= today && day.items.length > 0 && <Button variant="outline" className="h-11 flex-1 md:flex-none" onClick={() => setClosing(true)}><CheckCircle2 className="mr-1 h-4 w-4" />Chốt sổ</Button>}
          </>}
        </div>
      </>}
      {day && date === today && <MyMonth />}
      {form && <ItemForm item={form === 'new' ? null : form} presetKr={form === 'new' ? presetKr : null} date={date} krs={day?.krs ?? []} marketing={marketing} onClose={() => setForm(null)} onSaved={refresh} />}
      {upd && <UpdateSheet item={upd} onClose={() => setUpd(null)} onEdit={() => { setForm(upd); setUpd(null); }} onSaved={refresh} />}
      {closing && day && <CloseSheet day={day} onClose={() => setClosing(false)} onSaved={refresh} />}
      {guide && <K3Guide onClose={() => setGuide(false)} />}
      {carrying && day && <CarrySheet items={day.carry} onClose={() => setCarrying(false)} onSaved={refresh} />}
    </div>
  );
}

/** KF sắp đến hạn (≤ 3 ngày) hoặc quá hạn mà chưa đạt, chưa có việc hôm nay — bấm để thêm vào 3K. */
function DueSoon({ krs, linked, today, onPick }: { krs: K3dKf[]; linked: Set<string>; today: string; onPick: (krId: string) => void }) {
  const list = krs.filter((k) => k.due_date && k.pct < 100 && daysUntil(k.due_date, today) <= 3 && !linked.has(k.id))
    .sort((a, b) => a.due_date!.localeCompare(b.due_date!));
  if (!list.length) return null;
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 dark:border-amber-900 dark:bg-amber-950/40" aria-label="KF sắp đến hạn">
      <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-amber-900 dark:text-amber-100"><Flag className="h-4 w-4" />Sắp đến hạn · bấm để thêm vào hôm nay</p>
      <div className="space-y-1.5">{list.map((k) => {
        const d = dueInfo(k.due_date!, k.pct, today);
        return (
          <button key={k.id} type="button" onClick={() => onPick(k.id)} className="flex min-h-12 w-full items-center gap-2 rounded-xl bg-background px-3 py-2 text-left text-sm active:bg-muted">
            <Plus className="h-4 w-4 shrink-0 text-primary" />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{k.title}</span><span className="block truncate text-[11px] text-muted-foreground">{k.objective} · {Math.round(k.pct)}%</span></span>
            <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium', DUE_TONE[d.tone])}>{d.label}</span>
          </button>
        );
      })}</div>
    </section>
  );
}

export function DateNav({ date, today, min, max, onChange }: { date: string; today: string; min?: string; max?: string; onChange: (d: string) => void }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border bg-card p-1.5">
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Ngày trước" disabled={!!min && date <= min} onClick={() => onChange(addDays(date, -1))}><ChevronLeft /></Button>
      <button type="button" className="flex-1 text-center text-sm font-semibold" onClick={() => onChange(today)}>{dayLabel(date, today)}</button>
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Ngày sau" disabled={!!max && date >= max} onClick={() => onChange(addDays(date, 1))}><ChevronRight /></Button>
    </div>
  );
}

const TONE = { none: 'text-muted-foreground', on_time: 'text-emerald-700 dark:text-emerald-400', late: 'text-amber-700 dark:text-amber-400' };
const PLAN_TONE = { off: TONE.none, pending: TONE.none, planned: TONE.on_time, missed: 'text-red-600 dark:text-red-400' };
const CLOSE_TONE = { off: TONE.none, pending: TONE.none, on_time: TONE.on_time, late: TONE.late, missing: 'text-red-600 dark:text-red-400' };

export function DayStatus({ day }: { day: K3dDay }) {
  const plan = planState(day.first_planned_at, day.plan_due, day.obligated);
  const close = closeState(day.closed_at, day.close_due, day.obligated);
  const done = day.items.filter((i) => i.pct >= 100).length;
  const avg = day.items.length ? Math.round(day.items.reduce((s, i) => s + Math.min(i.pct, 100), 0) / day.items.length) : 0;
  return (
    <div className="rounded-2xl border bg-card p-3">
      <div className="flex items-end justify-between gap-3">
        <div><p className="text-2xl font-bold tabular-nums">{done}<span className="text-base font-medium text-muted-foreground">/{day.items.length} việc xong</span></p></div>
        <p className="text-sm font-semibold tabular-nums">{avg}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', avg >= 100 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${avg}%` }} /></div>
      {!day.obligated && <p className="mt-3 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-muted-foreground">Ngày nghỉ theo lịch phòng — không bắt buộc lập 3K.</p>}
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <p className={cn('flex items-center gap-1.5', PLAN_TONE[plan])}><Clock className="h-3.5 w-3.5 shrink-0" />
          {plan === 'pending' ? `Lập trước ${vnTime(day.plan_due)}` : plan === 'planned' ? `${PLAN_STATE.planned} · ${vnTime(day.first_planned_at!)}` : PLAN_STATE[plan]}</p>
        <p className={cn('flex items-center gap-1.5', CLOSE_TONE[close])}><Lock className="h-3.5 w-3.5 shrink-0" />
          {close === 'pending' ? `Tổng kết trước ${day.config.close_by === '24:00' ? '24h' : day.config.close_by}` : day.closed_at ? `${CLOSE_STATE[close]} · ${vnTime(day.closed_at)}` : CLOSE_STATE[close]}</p>
      </div>
      {day.note && <p className="mt-2 rounded-lg bg-muted/60 px-2.5 py-2 text-xs"><b>Tổng kết:</b> {day.note}</p>}
    </div>
  );
}

export function ItemList({ items, onPick }: { items: K3dItem[]; onPick?: (i: K3dItem) => void }) {
  return (
    <div className="space-y-2">
      {sortItems(items).map((i) => {
        const p = PRIORITIES[i.priority];
        const done = i.pct >= 100;
        const st = ITEM_STATUS[itemStatus(i)];
        return (
          <button key={i.id} type="button" onClick={() => onPick?.(i)} disabled={!onPick}
            className={cn('w-full rounded-2xl border bg-card p-3 text-left transition-colors enabled:hover:border-primary/50 disabled:cursor-default',
              i.priority === 'focus' && 'border-violet-300 bg-violet-50/60 ring-1 ring-violet-200 dark:border-violet-800 dark:bg-violet-950/40 dark:ring-violet-900')}>
            <div className="flex items-start gap-2.5">
              {done ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground/50" />}
              <div className="min-w-0 flex-1">
                <p className={cn('font-medium leading-snug', done && 'text-muted-foreground line-through decoration-1')}>{i.title}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-medium', p.chip)}>{p.short}</span>
                  <span className={cn('text-[11px] font-medium', st.cls)}>{st.label}</span>
                  {i.late_added && <span className="rounded-full border border-amber-300 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-400">Phát sinh</span>}
                  {i.kr_title && <span className="max-w-[160px] truncate rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">↗ {i.kr_title}</span>}
                  {i.carried_from && <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">Từ hôm trước</span>}
                  {i.carried_to && <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">Đã chuyển sang ngày sau</span>}
                </div>
                {i.note && <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{i.note}</p>}
                {(i.vn || i.gb) && <div className="mt-1.5 space-y-0.5 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] text-amber-900 dark:bg-amber-950/60 dark:text-amber-100">
                  {i.vn && <p><b>VN:</b> {i.vn}</p>}{i.gb && <p><b>GB:</b> {i.gb}</p>}</div>}
              </div>
              <div className="w-20 shrink-0 text-right">
                <p className={cn('text-xs font-semibold tabular-nums', i.pct > 100 && 'text-violet-600')}>{i.kind === 'done' ? (done ? 'Xong' : 'Chưa') : `${Math.round(i.pct)}%`}</p>
                {i.kind !== 'done' && <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">{resultText(i)}</p>}
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', done ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${Math.min(i.pct, 100)}%` }} /></div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function Chips<T extends string>({ value, options, onChange, label, className }: { value: T; options: { key: T; label: string; cls?: string }[]; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex flex-wrap gap-1.5', className)}>
      {options.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={value === o.key} onClick={() => onChange(o.key)}
          className={cn('min-h-9 rounded-full border px-3 text-sm transition-colors', value === o.key ? (o.cls ?? 'border-primary bg-primary text-primary-foreground') : 'bg-background text-muted-foreground hover:text-foreground')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function ItemForm({ item, presetKr = null, date, krs, marketing, onClose, onSaved }: { item: K3dItem | null; presetKr?: string | null; date: string; krs: K3dKf[]; marketing: boolean; onClose: () => void; onSaved: () => void }) {
  const preset = !item && presetKr ? krs.find((k) => k.id === presetKr) ?? null : null;
  const [krId, setKrId] = useState<string | null>(item?.kr_id ?? preset?.id ?? null);
  const kf = krs.find((k) => k.id === krId) ?? null;
  const [title, setTitle] = useState(item?.title ?? preset?.title ?? '');
  const [priority, setPriority] = useState<K3dPriority>(item?.priority ?? (preset ? 'high' : 'medium'));
  const [kind, setKind] = useState<K3dKind>(item?.kind ?? preset?.kind ?? 'done');
  const [start, setStart] = useState(item && needsStart(item.kind) ? String(item.start_value) : '');
  const [target, setTarget] = useState(item && item.kind !== 'done' && item.kind !== 'checklist' ? String(item.target) : '');
  const [unit, setUnit] = useState(item?.unit ?? preset?.unit ?? '');
  const [steps, setSteps] = useState<string[]>(item?.steps.length ? item.steps.map((x) => x.t) : ['', '']);
  const [confirmDel, setConfirmDel] = useState(false);
  const cleanSteps = steps.map((x) => x.trim()).filter(Boolean);
  const m = useMutation({
    mutationFn: () => saveItem({ id: item?.id ?? null, date, title, kind, priority, unit, steps: cleanSteps, krId,
      start: needsStart(kind) ? Number(start) : 0, target: kind === 'done' || kind === 'checklist' ? null : Number(target) }),
    onSuccess: () => { toast.success(item ? 'Đã lưu việc' : 'Đã thêm việc'); onSaved(); onClose(); },
    onError: (e) => toast.error(k3dErr(e)),
  });
  const del = useMutation({ mutationFn: () => deleteItem(item!.id), onSuccess: () => { toast.success('Đã xoá việc'); onSaved(); onClose(); }, onError: (e) => toast.error(k3dErr(e)) });
  const valid = title.trim().length > 0 && (kind === 'done' || (kind === 'checklist' ? cleanSteps.length > 0 && cleanSteps.length <= 20
    : target.trim() !== '' && (!needsStart(kind) || start.trim() !== '')));
  const setStep = (i: number, v: string) => setSteps((s) => s.map((x, j) => (j === i ? v : x)));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>{item ? 'Sửa việc' : 'Thêm việc'}</DialogTitle><DialogDescription>Làm gì · đo bằng gì · ưu tiên mức nào</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) m.mutate(); }}>
          {krs.length > 0 && <div className="space-y-1.5"><Label htmlFor="k3d-kf">Thuộc KF nào? <span className="font-normal text-muted-foreground">· từ Mục tiêu KG</span></Label>
            <select id="k3d-kf" value={krId ?? ''} className="h-11 w-full rounded-xl border bg-background px-3 text-sm" onChange={(e) => {
              const k = krs.find((x) => x.id === e.target.value) ?? null; setKrId(k?.id ?? null);
              if (k) { setTitle(k.title); setKind(k.kind); setUnit(k.unit ?? ''); setStart(k.kind === 'decrease' ? String(k.current) : ''); setTarget(''); }
            }}>
              <option value="">— Không thuộc KF nào —</option>
              {[...new Set(krs.map((k) => k.objective))].map((o) => <optgroup key={o} label={`KG: ${o}`}>
                {krs.filter((k) => k.objective === o).map((k) => <option key={k.id} value={k.id}>{k.is_focus ? '⭐ ' : ''}{k.title} ({fmtValue(k.kind, k.current, k.unit)} / {fmtValue(k.kind, k.target, k.unit)}){k.due_date ? ` · hạn ${fmtDay(k.due_date)}` : ''}</option>)}
              </optgroup>)}
            </select>
            {kf && <p className="text-xs text-blue-700 dark:text-blue-400">{CUMULATIVE_KINDS.includes(kf.kind) ? 'Kết quả hôm nay sẽ tự cộng vào KF.' : 'KF này cập nhật số trong Mục tiêu KG.'}{kf.due_date ? ` Hạn KF: ${fmtDay(kf.due_date)}.` : ''}</p>}
          </div>}
          <div className="space-y-1.5"><Label htmlFor="k3d-title">Làm gì? <span className="font-normal text-muted-foreground">· KF</span></Label>
            <Input id="k3d-title" autoFocus value={title} maxLength={300} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Gọi 30 khách cũ khu vực Hà Nội" className="h-11" />
            <p className="text-[11px] text-muted-foreground">Ghi rõ làm gì, bao nhiêu: ✗ “Gọi data” → ✓ “Gọi 30 data mới”.</p></div>
          <div className="space-y-1.5"><Label>Ưu tiên</Label>
            <Chips label="Ưu tiên" value={priority} onChange={setPriority} options={PRIORITY_ORDER.map((k) => ({ key: k, label: PRIORITIES[k].short, cls: PRIORITIES[k].chip + ' font-semibold' }))} />
            {priority === 'focus' && <p className="text-xs text-muted-foreground">Mũi khoan của ngày — tối đa 3 việc Trọng tâm.</p>}
          </div>
          {kf ? <p className="rounded-xl bg-muted/60 px-3 py-2 text-sm">Đo bằng: <b>{KINDS[kind].icon} {KINDS[kind].label}</b>{unit ? ` · ${unit}` : ''} <span className="text-muted-foreground">— theo KF</span></p> :
          <div className="space-y-1.5"><Label>Đo bằng gì? <span className="font-normal text-muted-foreground">· KPI</span></Label>
            {marketing ? <>
            <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5" aria-label="Chỉ số nhanh">
              <span className="shrink-0 self-center text-[11px] text-muted-foreground">Nhanh:</span>
              {QUICK_METRICS.map((q) => (
                <button key={q.label} type="button" className="min-h-8 shrink-0 rounded-full bg-muted px-2.5 text-xs font-medium hover:bg-primary/10"
                  onClick={() => { setKind(q.kind); setUnit(q.unit); if (!title.trim()) setTitle(q.title); }}>{q.label}</button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Đo lường" className="space-y-1.5">
              {KIND_GROUPS.map((g) => (
                <div key={g.label}>
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{g.label}</p>
                  <div className={cn('grid gap-1.5', g.kinds.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
                    {g.kinds.map((k) => (
                      <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                        className={cn('rounded-xl border p-2 text-left transition-colors', kind === k ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'bg-background hover:border-primary/40')}>
                        <span className="block text-[13px] font-medium leading-tight">{KINDS[k].icon} {k === 'max' ? 'Chi phí / Tối đa' : KINDS[k].label}</span>
                        <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{MKT_EXAMPLES[k] ?? KINDS[k].example}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              {kind === 'decrease' && <p className="text-xs text-muted-foreground">Việc cũ đo kiểu “Giảm xuống” — nên đổi sang “Chi phí / Không vượt quá”.</p>}
            </div>
            </> : (
            <div role="radiogroup" aria-label="Đo lường" className="grid grid-cols-2 gap-1.5">
              {KIND_ORDER.map((k) => (
                <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)}
                  className={cn('rounded-xl border p-2 text-left transition-colors', kind === k ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'bg-background hover:border-primary/40')}>
                  <span className="block text-sm font-medium">{KINDS[k].icon} {KINDS[k].label}</span>
                  <span className="block truncate text-[11px] text-muted-foreground">{KINDS[k].example}</span>
                </button>
              ))}
            </div>
            )}
            <p className="text-xs text-muted-foreground">{KINDS[kind].hint}.</p>
          </div>}
          {kind === 'checklist' && <div className="space-y-1.5"><Label>Các bước</Label>
            {steps.map((x, i) => (
              <div key={i} className="flex gap-1.5">
                <Input value={x} maxLength={200} onChange={(e) => setStep(i, e.target.value)} placeholder={`Bước ${i + 1}`} className="h-10" aria-label={`Bước ${i + 1}`} />
                {steps.length > 1 && <Button type="button" variant="ghost" size="icon" className="h-10 w-10 shrink-0" aria-label="Bỏ bước" onClick={() => setSteps((s) => s.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>}
              </div>
            ))}
            {steps.length < 20 && <Button type="button" variant="outline" size="sm" onClick={() => setSteps((s) => [...s, ''])}><Plus className="mr-1 h-4 w-4" />Thêm bước</Button>}
          </div>}
          {kind !== 'done' && kind !== 'checklist' && <div className="grid grid-cols-2 gap-2">
            {needsStart(kind) && <div className="space-y-1.5"><Label htmlFor="k3d-start">Hiện tại</Label><Input id="k3d-start" inputMode="decimal" type="number" step="any" value={start} onChange={(e) => setStart(e.target.value)} className="h-11" /></div>}
            <div className="space-y-1.5"><Label htmlFor="k3d-target">{kf ? 'Chỉ tiêu hôm nay' : KINDS[kind].target}</Label><Input id="k3d-target" inputMode="decimal" type="number" min={0} step="any" value={target} onChange={(e) => setTarget(e.target.value)} className="h-11" /></div>
            {hasUnit(kind) && <div className="space-y-1.5"><Label htmlFor="k3d-unit">Đơn vị</Label><Input id="k3d-unit" list="k3d-units" readOnly={!!kf} value={unit} maxLength={40} placeholder="bài, khách, lỗi…" onChange={(e) => setUnit(e.target.value)} className="h-11" />
              <datalist id="k3d-units">{UNIT_SUGGESTIONS.map((u) => <option key={u} value={u} />)}</datalist></div>}
          </div>}
          <DialogFooter className="gap-2 max-md:flex-row">
            {item && <Button type="button" variant="ghost" className="text-destructive max-md:flex-1" onClick={() => setConfirmDel(true)}><Trash2 className="mr-1 h-4 w-4" />Xoá</Button>}
            <Button type="submit" className="h-11 max-md:flex-[2]" disabled={!valid || m.isPending}>{m.isPending ? 'Đang lưu…' : item ? 'Lưu' : 'Thêm việc'}</Button>
          </DialogFooter>
        </form>
        <AlertDialog open={confirmDel} onOpenChange={setConfirmDel}>
          <AlertDialogContent className="max-md:w-[calc(100%-2rem)] max-md:rounded-3xl">
            <AlertDialogHeader><AlertDialogTitle>Xoá việc này?</AlertDialogTitle><AlertDialogDescription>“{item?.title}” sẽ bị xoá khỏi ngày.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Huỷ</AlertDialogCancel><AlertDialogAction onClick={() => del.mutate()} className="bg-destructive text-destructive-foreground">Xoá</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}

function UpdateSheet({ item, onClose, onEdit, onSaved }: { item: K3dItem; onClose: () => void; onEdit: () => void; onSaved: () => void }) {
  const capped = item.kind === 'max' || item.kind === 'budget';
  const [value, setValue] = useState(capped && !item.result_at ? '' : String(item.current));
  const [note, setNote] = useState(item.note ?? '');
  const [ticks, setTicks] = useState<boolean[]>(item.steps.map((x) => !!x.d));
  const done = () => { toast.success('Đã cập nhật'); onSaved(); onClose(); };
  const m = useMutation({ mutationFn: (v: number) => updateItem(item.id, v, note), onSuccess: done, onError: (e) => toast.error(k3dErr(e)) });
  const chk = useMutation({ mutationFn: () => checkItem(item.id, ticks, note), onSuccess: done, onError: (e) => toast.error(k3dErr(e)) });
  const p = PRIORITIES[item.priority];
  const unitLabel = item.unit ? ` (${item.unit})` : item.kind === 'money' || item.kind === 'budget' ? ' (đ)' : item.kind === 'percent' ? ' (%)' : item.kind === 'ratio' ? ' (x)' : '';
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader>
          <DialogTitle className="pr-6 text-left leading-snug">{item.title}</DialogTitle>
          <DialogDescription className="text-left"><span className={cn('mr-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium', p.chip)}>{p.short}</span>
            {KINDS[item.kind].icon} {targetText(item)}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {item.kind === 'done' && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant={item.current >= 1 ? 'outline' : 'secondary'} className="h-12" disabled={m.isPending} onClick={() => m.mutate(0)}><Circle className="mr-1 h-4 w-4" />Chưa xong</Button>
              <Button className="h-12 bg-emerald-600 hover:bg-emerald-700" disabled={m.isPending} onClick={() => m.mutate(1)}><CheckCircle2 className="mr-1 h-4 w-4" />Đã xong</Button>
            </div>
          )}
          {item.kind === 'checklist' && (
            <div className="space-y-1.5">
              {item.steps.map((x, i) => (
                <label key={i} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2">
                  <input type="checkbox" className="h-5 w-5" checked={ticks[i]} onChange={() => setTicks((t) => t.map((v, j) => (j === i ? !v : v)))} />
                  <span className={cn('text-sm', ticks[i] && 'text-muted-foreground line-through')}>{x.t}</span>
                </label>
              ))}
            </div>
          )}
          {item.kind !== 'done' && item.kind !== 'checklist' && (
            <div className="space-y-1.5"><Label htmlFor="k3d-val">{item.kind === 'budget' ? 'Đã chi' : item.kind === 'max' || item.kind === 'ratio' ? 'Thực tế' : 'Đạt được'}{unitLabel}</Label>
              <Input id="k3d-val" autoFocus type="number" min={0} inputMode="decimal" step="any" value={value} onChange={(e) => setValue(e.target.value)} className="h-12 text-lg" />
              <p className="text-xs text-muted-foreground">{item.kind === 'budget' ? 'Nhập số tiền đã chi trong ngày — không vượt ngân sách là đạt.' : item.kind === 'max' ? 'Nhập số thực tế — không vượt mức tối đa là đạt.' : item.kind === 'ratio' ? 'Nhập chỉ số mới nhất (lấy từ báo cáo, không ước lượng).' : 'Nhập tổng đạt được trong ngày (con số thật, không ước lượng).'}</p>
            </div>
          )}
          <div className="space-y-1.5"><Label htmlFor="k3d-note">Ghi chú / vướng mắc</Label>
            <Textarea id="k3d-note" rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Không bắt buộc" /></div>
        </div>
        <DialogFooter className="gap-2 max-md:flex-row">
          <Button variant="ghost" className="max-md:flex-1" onClick={onEdit}><Pencil className="mr-1 h-4 w-4" />Sửa việc</Button>
          {item.kind === 'checklist'
            ? <Button className="h-11 max-md:flex-[2]" disabled={chk.isPending} onClick={() => chk.mutate()}>{chk.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
            : item.kind !== 'done'
              ? <Button className="h-11 max-md:flex-[2]" disabled={value.trim() === '' || m.isPending} onClick={() => m.mutate(Number(value))}>{m.isPending ? 'Đang lưu…' : 'Lưu kết quả'}</Button>
              : <Button variant="outline" className="h-11 max-md:flex-[2]" disabled={m.isPending} onClick={() => m.mutate(item.current)}>Lưu ghi chú</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseSheet({ day, onClose, onSaved }: { day: K3dDay; onClose: () => void; onSaved: () => void }) {
  const [note, setNote] = useState(day.note ?? '');
  const short = sortItems(day.items.filter((i) => i.pct < 100));
  const [vngb, setVngb] = useState<Record<string, { vn: string; gb: string }>>(() => Object.fromEntries(short.map((i) => [i.id, { vn: i.vn ?? '', gb: i.gb ?? '' }])));
  const m = useMutation({
    mutationFn: () => closeDay(day.date, note, short.map((i) => ({ id: i.id, ...vngb[i.id] }))),
    onSuccess: () => { toast.success('Đã chốt sổ'); onSaved(); onClose(); }, onError: (e) => toast.error(k3dErr(e)),
  });
  const done = day.items.length - short.length;
  const late = Date.now() > Date.parse(day.close_due);
  const ready = short.every((i) => vngb[i.id]?.vn.trim() && vngb[i.id]?.gb.trim());
  const set = (id: string, k: 'vn' | 'gb', v: string) => setVngb((x) => ({ ...x, [id]: { ...x[id], [k]: v } }));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>Tổng kết & chốt sổ</DialogTitle>
          <DialogDescription>{dayLabel(day.date, day.today)} · {done}/{day.items.length} việc đạt. Kiểm tra lại kết quả từng việc trước khi chốt.</DialogDescription></DialogHeader>
        {late && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">Đã qua hạn chốt — ngày này sẽ ghi nhận <b>Tổng kết muộn</b>.</p>}
        {short.length > 0 && <div className="space-y-3">
          <p className="text-sm font-semibold">Việc chưa đạt — ghi VNGB <span className="font-normal text-muted-foreground">(bắt buộc)</span></p>
          {short.map((i) => (
            <div key={i.id} className="space-y-2 rounded-xl border p-3">
              <p className="text-sm font-medium">{i.title} <span className="text-xs font-normal text-muted-foreground">· {Math.round(i.pct)}%</span></p>
              <Textarea rows={2} maxLength={1000} value={vngb[i.id]?.vn ?? ''} onChange={(e) => set(i.id, 'vn', e.target.value)} placeholder="Vấn đề – Nguyên nhân: vì sao chưa đạt?" aria-label={`Vấn đề nguyên nhân: ${i.title}`} />
              <Textarea rows={2} maxLength={1000} value={vngb[i.id]?.gb ?? ''} onChange={(e) => set(i.id, 'gb', e.target.value)} placeholder="Giải pháp: sẽ làm gì để đạt?" aria-label={`Giải pháp: ${i.title}`} />
            </div>
          ))}
        </div>}
        <div className="space-y-1.5"><Label htmlFor="k3d-sum">Tổng kết ngày</Label>
          <Textarea id="k3d-sum" rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nhận xét chung (không bắt buộc)" /></div>
        <p className="text-xs text-muted-foreground">Sau khi chốt sổ không sửa được nữa. Có thể mở lại trước hạn chốt nếu cần.</p>
        <DialogFooter><Button className="h-11 w-full sm:w-auto" disabled={!ready || m.isPending} onClick={() => m.mutate()}>{m.isPending ? 'Đang chốt…' : ready ? 'Chốt sổ' : 'Ghi đủ VNGB để chốt'}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CarrySheet({ items, onClose, onSaved }: { items: K3dItem[]; onClose: () => void; onSaved: () => void }) {
  const [sel, setSel] = useState<Set<string>>(() => new Set(items.map((i) => i.id)));
  useEffect(() => { setSel(new Set(items.map((i) => i.id))); }, [items]);
  const m = useMutation({ mutationFn: () => carryItems([...sel]), onSuccess: (n) => { toast.success(`Đã chuyển ${n} việc sang hôm nay`); onSaved(); onClose(); }, onError: (e) => toast.error(k3dErr(e)) });
  const toggle = (id: string) => setSel((s) => { const x = new Set(s); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>Chuyển việc chưa xong</DialogTitle><DialogDescription>Chọn việc muốn làm tiếp hôm nay. Kết quả đang có được giữ nguyên.</DialogDescription></DialogHeader>
        <div className="space-y-2">
          {items.map((i) => (
            <label key={i.id} className="flex cursor-pointer items-start gap-3 rounded-xl border p-3">
              <input type="checkbox" className="mt-1 h-4 w-4" checked={sel.has(i.id)} onChange={() => toggle(i.id)} />
              <span className="min-w-0 flex-1"><span className="block text-sm font-medium">{i.title}</span>
                <span className="text-xs text-muted-foreground">{i.work_date.split('-').reverse().join('/')} · {PRIORITIES[i.priority].label} · {Math.round(i.pct)}%</span></span>
            </label>
          ))}
        </div>
        <DialogFooter><Button className="h-11 w-full sm:w-auto" disabled={!sel.size || m.isPending} onClick={() => m.mutate()}>Chuyển {sel.size} việc</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
