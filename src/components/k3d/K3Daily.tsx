import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowRightLeft, CheckCircle2, ChevronLeft, ChevronRight, Circle, Clock, Lock, Pencil, Plus, Star, Trash2, Unlock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { KR_KINDS, addDays, fmtKrValue, vnToday, type OkrKrKind } from '@/lib/okr/logic';
import { carryItems, closeDay, deleteItem, k3dErr, k3dKeys, readDay, reopenDay, saveItem, updateItem, type K3dDay, type K3dItem } from '@/lib/k3d/api';
import { PRIORITIES, PRIORITY_ORDER, closeTiming, dayLabel, hasUnit, needsStart, planTiming, sortItems, vnTime, type K3dPriority } from '@/lib/k3d/logic';

export const SHEET = 'max-h-[90dvh] max-w-lg overflow-y-auto max-md:left-0 max-md:right-0 max-md:top-auto max-md:bottom-0 max-md:translate-x-0 max-md:translate-y-0 max-md:w-full max-md:max-w-none max-md:rounded-b-none max-md:rounded-t-3xl max-md:p-4 max-md:pb-[max(1rem,env(safe-area-inset-bottom))]';
const KIND_ORDER: OkrKrKind[] = ['done', 'increase', 'money', 'percent', 'decrease'];
const KIND_SHORT: Record<OkrKrKind, string> = { done: 'Xong / Chưa', increase: 'Số lượng', money: 'Tiền', percent: 'Tỷ lệ %', decrease: 'Giảm xuống' };

/** 3K của tôi: danh sách việc theo ngày. */
export function K3Daily() {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const qc = useQueryClient();
  const today = vnToday();
  const [date, setDate] = useState(today);
  const q = useQuery({ queryKey: k3dKeys.day(uid, uid, date), queryFn: () => readDay(null, date), enabled: !!uid, staleTime: 15_000 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['k3d-day', uid] });
  const [form, setForm] = useState<K3dItem | 'new' | null>(null);
  const [upd, setUpd] = useState<K3dItem | null>(null);
  const [closing, setClosing] = useState(false);
  const [carrying, setCarrying] = useState(false);
  const day = q.data;
  const closed = !!day?.closed_at;
  const editable = !!day && !closed;
  const canAdd = editable && date >= today && date <= addDays(today, 1);
  const reopen = useMutation({ mutationFn: () => reopenDay(date), onSuccess: () => { toast.success('Đã mở lại ngày'); void refresh(); }, onError: (e) => toast.error(k3dErr(e)) });

  return (
    <div className="space-y-3">
      <DateNav date={date} today={today} min={addDays(today, -7)} max={addDays(today, 1)} onChange={setDate} />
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
        {editable && date === today && day.items.length > 0 && !day.items.some((i) => i.priority === 'focus') && (
          <p className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-xs text-violet-800 dark:bg-violet-950 dark:text-violet-200"><Star className="h-4 w-4" />Chưa chọn việc ⭐ Trọng tâm cho hôm nay — bấm vào việc quan trọng nhất để đổi.</p>
        )}
        <ItemList items={day.items} onPick={(i) => (editable ? (i.work_date > today ? setForm(i) : setUpd(i)) : undefined)} />
        {!day.items.length && <div className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          {canAdd ? <>Chưa có việc nào. Lập trước <b>{vnTime(day.plan_due)}</b> để tính đúng hạn.</> : 'Ngày này không có việc.'}
        </div>}
        <div className="sticky bottom-0 z-30 -mx-1 flex gap-2 rounded-2xl border bg-background/95 p-2 shadow-lg backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:shadow-none">
          {closed ? <>
            <div className="flex flex-1 items-center gap-2 text-sm text-muted-foreground"><Lock className="h-4 w-4" />Đã chốt lúc {vnTime(day.closed_at!)}</div>
            {Date.now() <= Date.parse(day.close_due) && <Button variant="outline" onClick={() => reopen.mutate()} disabled={reopen.isPending}><Unlock className="mr-1 h-4 w-4" />Mở lại</Button>}
          </> : <>
            {canAdd && <Button className="h-11 flex-1 md:flex-none" onClick={() => setForm('new')}><Plus className="mr-1 h-4 w-4" />Thêm việc</Button>}
            {date <= today && day.items.length > 0 && <Button variant="outline" className="h-11 flex-1 md:flex-none" onClick={() => setClosing(true)}><CheckCircle2 className="mr-1 h-4 w-4" />Chốt ngày</Button>}
          </>}
        </div>
      </>}
      {form && <ItemForm item={form === 'new' ? null : form} date={date} onClose={() => setForm(null)} onSaved={refresh} />}
      {upd && <UpdateSheet item={upd} onClose={() => setUpd(null)} onEdit={() => { setForm(upd); setUpd(null); }} onSaved={refresh} />}
      {closing && day && <CloseSheet day={day} onClose={() => setClosing(false)} onSaved={refresh} />}
      {carrying && day && <CarrySheet items={day.carry} onClose={() => setCarrying(false)} onSaved={refresh} />}
    </div>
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

export function DayStatus({ day }: { day: K3dDay }) {
  const plan = planTiming(day.first_planned_at, day.plan_due);
  const close = closeTiming(day.closed_at, day.close_due);
  const done = day.items.filter((i) => i.pct >= 100).length;
  const avg = day.items.length ? Math.round(day.items.reduce((s, i) => s + i.pct, 0) / day.items.length) : 0;
  return (
    <div className="rounded-2xl border bg-card p-3">
      <div className="flex items-end justify-between gap-3">
        <div><p className="text-2xl font-bold tabular-nums">{done}<span className="text-base font-medium text-muted-foreground">/{day.items.length} việc xong</span></p></div>
        <p className="text-sm font-semibold tabular-nums">{avg}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', avg >= 100 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${avg}%` }} /></div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <p className={cn('flex items-center gap-1.5', TONE[plan])}><Clock className="h-3.5 w-3.5 shrink-0" />
          {plan === 'none' ? `Hạn lập ${vnTime(day.plan_due)}` : `${plan === 'on_time' ? 'Lập đúng hạn' : 'Lập muộn'} · ${vnTime(day.first_planned_at!)}`}</p>
        <p className={cn('flex items-center gap-1.5', TONE[close])}><Lock className="h-3.5 w-3.5 shrink-0" />
          {close === 'none' ? 'Chốt trước 24:00' : `${close === 'on_time' ? 'Chốt đúng hạn' : 'Chốt muộn'} · ${vnTime(day.closed_at!)}`}</p>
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
                  {i.late_added && <span className="rounded-full border border-amber-300 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-400">Lập sau 8h30</span>}
                  {i.carried_from && <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">Từ hôm trước</span>}
                  {i.carried_to && <span className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">Đã chuyển sang ngày sau</span>}
                </div>
                {i.note && <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{i.note}</p>}
              </div>
              <div className="w-20 shrink-0 text-right">
                <p className="text-xs font-semibold tabular-nums">{i.kind === 'done' ? (done ? 'Xong' : 'Chưa') : `${Math.round(i.pct)}%`}</p>
                {i.kind !== 'done' && <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">{fmtKrValue(i.kind, i.current, '')}/{fmtKrValue(i.kind, i.target, i.unit ?? '')}</p>}
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', done ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${i.pct}%` }} /></div>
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

function ItemForm({ item, date, onClose, onSaved }: { item: K3dItem | null; date: string; onClose: () => void; onSaved: () => void }) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [priority, setPriority] = useState<K3dPriority>(item?.priority ?? 'medium');
  const [kind, setKind] = useState<OkrKrKind>(item?.kind ?? 'done');
  const [start, setStart] = useState(item && needsStart(item.kind) ? String(item.start_value) : '');
  const [target, setTarget] = useState(item && item.kind !== 'done' ? String(item.target) : '');
  const [unit, setUnit] = useState(item?.unit ?? '');
  const [confirmDel, setConfirmDel] = useState(false);
  const m = useMutation({
    mutationFn: () => saveItem({ id: item?.id ?? null, date, title, kind, priority, unit,
      start: needsStart(kind) ? Number(start) : 0, target: kind === 'done' ? null : Number(target) }),
    onSuccess: () => { toast.success(item ? 'Đã lưu việc' : 'Đã thêm việc'); onSaved(); onClose(); },
    onError: (e) => toast.error(k3dErr(e)),
  });
  const del = useMutation({ mutationFn: () => deleteItem(item!.id), onSuccess: () => { toast.success('Đã xoá việc'); onSaved(); onClose(); }, onError: (e) => toast.error(k3dErr(e)) });
  const valid = title.trim().length > 0 && (kind === 'done' || (target.trim() !== '' && (!needsStart(kind) || start.trim() !== '')));
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>{item ? 'Sửa việc' : 'Thêm việc'}</DialogTitle><DialogDescription>Làm gì · đo bằng gì · ưu tiên mức nào</DialogDescription></DialogHeader>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (valid) m.mutate(); }}>
          <div className="space-y-1.5"><Label htmlFor="k3d-title">Làm gì?</Label>
            <Input id="k3d-title" autoFocus value={title} maxLength={300} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Viết 3 bài fanpage" className="h-11" /></div>
          <div className="space-y-1.5"><Label>Ưu tiên</Label>
            <Chips label="Ưu tiên" value={priority} onChange={setPriority} options={PRIORITY_ORDER.map((k) => ({ key: k, label: PRIORITIES[k].short, cls: PRIORITIES[k].chip + ' font-semibold' }))} />
            {priority === 'focus' && <p className="text-xs text-muted-foreground">Mỗi ngày chỉ 1 việc Trọng tâm — việc Trọng tâm cũ (nếu có) sẽ chuyển về Cao.</p>}
          </div>
          <div className="space-y-1.5"><Label>Đo bằng gì?</Label>
            <Chips label="Đo lường" value={kind} onChange={setKind} options={KIND_ORDER.map((k) => ({ key: k, label: KIND_SHORT[k] }))} />
            <p className="text-xs text-muted-foreground">{KR_KINDS[kind].hint}. {KR_KINDS[kind].example}</p>
          </div>
          {kind !== 'done' && <div className="grid grid-cols-2 gap-2">
            {needsStart(kind) && <div className="space-y-1.5"><Label htmlFor="k3d-start">Bắt đầu</Label><Input id="k3d-start" inputMode="decimal" type="number" step="any" value={start} onChange={(e) => setStart(e.target.value)} className="h-11" /></div>}
            <div className="space-y-1.5"><Label htmlFor="k3d-target">{kind === 'money' ? 'Chỉ tiêu (đ)' : kind === 'percent' ? 'Mục tiêu (%)' : 'Chỉ tiêu'}</Label><Input id="k3d-target" inputMode="decimal" type="number" step="any" value={target} onChange={(e) => setTarget(e.target.value)} className="h-11" /></div>
            {hasUnit(kind) && <div className="space-y-1.5"><Label htmlFor="k3d-unit">Đơn vị</Label><Input id="k3d-unit" value={unit} maxLength={40} placeholder="bài, khách…" onChange={(e) => setUnit(e.target.value)} className="h-11" /></div>}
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
  const [value, setValue] = useState(String(item.current));
  const [note, setNote] = useState(item.note ?? '');
  const m = useMutation({
    mutationFn: (v: number) => updateItem(item.id, v, note),
    onSuccess: () => { toast.success('Đã cập nhật'); onSaved(); onClose(); },
    onError: (e) => toast.error(k3dErr(e)),
  });
  const p = PRIORITIES[item.priority];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader>
          <DialogTitle className="pr-6 text-left leading-snug">{item.title}</DialogTitle>
          <DialogDescription className="text-left"><span className={cn('mr-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium', p.chip)}>{p.short}</span>
            {item.kind === 'done' ? 'Xong / Chưa' : `Mục tiêu ${fmtKrValue(item.kind, item.target, item.unit ?? '')}`}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {item.kind === 'done' ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant={item.current >= 1 ? 'outline' : 'secondary'} className="h-12" disabled={m.isPending} onClick={() => m.mutate(0)}><Circle className="mr-1 h-4 w-4" />Chưa xong</Button>
              <Button className="h-12 bg-emerald-600 hover:bg-emerald-700" disabled={m.isPending} onClick={() => m.mutate(1)}><CheckCircle2 className="mr-1 h-4 w-4" />Đã xong</Button>
            </div>
          ) : (
            <div className="space-y-1.5"><Label htmlFor="k3d-val">Đạt được{item.unit ? ` (${item.unit})` : item.kind === 'money' ? ' (đ)' : item.kind === 'percent' ? ' (%)' : ''}</Label>
              <Input id="k3d-val" autoFocus type="number" inputMode="decimal" step="any" value={value} onChange={(e) => setValue(e.target.value)} className="h-12 text-lg" />
              <p className="text-xs text-muted-foreground">Nhập tổng đạt được trong ngày (không cộng dồn). {needsStart(item.kind) ? `Bắt đầu ${fmtKrValue(item.kind, item.start_value, item.unit ?? '')} → mục tiêu ${fmtKrValue(item.kind, item.target, item.unit ?? '')}.` : ''}</p>
            </div>
          )}
          <div className="space-y-1.5"><Label htmlFor="k3d-note">Ghi chú / vướng mắc</Label>
            <Textarea id="k3d-note" rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Không bắt buộc" /></div>
        </div>
        <DialogFooter className="gap-2 max-md:flex-row">
          <Button variant="ghost" className="max-md:flex-1" onClick={onEdit}><Pencil className="mr-1 h-4 w-4" />Sửa việc</Button>
          {item.kind !== 'done'
            ? <Button className="h-11 max-md:flex-[2]" disabled={value.trim() === '' || m.isPending} onClick={() => m.mutate(Number(value))}>{m.isPending ? 'Đang lưu…' : 'Lưu kết quả'}</Button>
            : <Button variant="outline" className="h-11 max-md:flex-[2]" disabled={m.isPending} onClick={() => m.mutate(item.current)}>Lưu ghi chú</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CloseSheet({ day, onClose, onSaved }: { day: K3dDay; onClose: () => void; onSaved: () => void }) {
  const [note, setNote] = useState(day.note ?? '');
  const m = useMutation({ mutationFn: () => closeDay(day.date, note), onSuccess: () => { toast.success('Đã chốt ngày'); onSaved(); onClose(); }, onError: (e) => toast.error(k3dErr(e)) });
  const done = day.items.filter((i) => i.pct >= 100).length;
  const late = Date.now() > Date.parse(day.close_due);
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>Chốt ngày {dayLabel(day.date, day.today).toLowerCase()}</DialogTitle>
          <DialogDescription>{done}/{day.items.length} việc xong. Kiểm tra lại kết quả từng việc trước khi chốt.</DialogDescription></DialogHeader>
        {late && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">Đã qua 24h — ngày này sẽ ghi nhận <b>Chốt muộn</b>.</p>}
        <div className="space-y-1.5"><Label htmlFor="k3d-sum">Tổng kết ngày</Label>
          <Textarea id="k3d-sum" rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Hôm nay làm được gì, vướng gì, mai làm gì (không bắt buộc)" /></div>
        <p className="text-xs text-muted-foreground">Sau khi chốt không sửa được nữa. Có thể mở lại trước 24h nếu cần.</p>
        <DialogFooter><Button className="h-11 w-full sm:w-auto" disabled={m.isPending} onClick={() => m.mutate()}>{m.isPending ? 'Đang chốt…' : 'Chốt ngày'}</Button></DialogFooter>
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
