import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays, CalendarRange, RefreshCw, Settings2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { addDays, vnToday } from '@/lib/okr/logic';
import { k3dErr, k3dKeys, readDay, readTeam, type K3dPerson } from '@/lib/k3d/api';
import { CLOSE_STATE, PLAN_STATE, STATE_TONE } from '@/lib/k3d/logic';
import { DateNav, DayStatus, ItemViews } from './K3Daily';
import { K3MonthBoard } from './K3Month';
import { K3ConfigSheet } from './K3Config';
import { K3LateInbox } from './K3Late';
import { SHEET } from './sheet';

type Filter = 'all' | 'missed' | 'late_plan' | 'pending' | 'extra' | 'not_closed' | 'late_close';
const FILTERS: Record<Filter, string> = { all: 'Tất cả', missed: 'Không lập', late_plan: 'Lập muộn', pending: 'Chưa lập', extra: 'Có phát sinh', not_closed: 'Chưa/không tổng kết', late_close: 'Tổng kết muộn' };

/** Theo dõi 3K của nhân viên trong phạm vi quản lý: theo ngày và báo cáo tháng. */
export function K3DailyTeam({ unit, units, canCompany, onUnitChange }: {
  unit: string; units: { id: string; name: string; block_name: string }[]; canCompany: boolean; onUnitChange: (u: string) => void;
}) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const [view, setView] = useState<'day' | 'month'>('day');
  const [config, setConfig] = useState(false);
  const today = useQuery({ queryKey: k3dKeys.team(uid, unit, vnToday()), queryFn: () => readTeam(vnToday(), unit), enabled: !!uid && !!unit, staleTime: 20_000, retry: 1 });
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl border bg-muted/40 p-1">
          {([['day', 'Theo ngày', CalendarDays], ['month', 'Báo cáo tháng', CalendarRange]] as const).map(([k, l, I]) => (
            <button key={k} type="button" onClick={() => setView(k)} aria-pressed={view === k}
              className={cn('flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-medium', view === k ? 'bg-background shadow-sm' : 'text-muted-foreground')}><I className="h-4 w-4" />{l}</button>
          ))}
        </div>
        {today.data?.can_config && <Button variant="outline" size="icon" className="h-11 w-11 shrink-0 rounded-xl" aria-label="Cài đặt giờ 3K" onClick={() => setConfig(true)}><Settings2 className="h-4 w-4" /></Button>}
      </div>
      <select aria-label="Phạm vi" value={unit} onChange={(e) => onUnitChange(e.target.value)} className="h-10 w-full rounded-xl border bg-background px-3 text-sm">
        {canCompany && <option value="org-company">Toàn công ty</option>}
        {units.map((u) => <option key={u.id} value={u.id}>{u.block_name === u.name ? u.name : `${u.block_name} · ${u.name}`}</option>)}
      </select>
      <K3LateInbox managerView />
      {view === 'day' ? <DayView unit={unit} /> : <K3MonthBoard unit={unit} />}
      {config && <K3ConfigSheet onClose={() => setConfig(false)} />}
    </div>
  );
}

function Bar({ parts }: { parts: { n: number; cls: string; label: string }[] }) {
  const total = parts.reduce((s, p) => s + p.n, 0);
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-muted">
        {total > 0 && parts.filter((p) => p.n > 0).map((p) => <div key={p.label} className={p.cls} style={{ width: `${(p.n / total) * 100}%` }} title={`${p.label}: ${p.n}`} />)}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
        {parts.map((p) => <span key={p.label} className="inline-flex items-center gap-1"><span className={cn('h-2 w-2 rounded-full', p.cls)} />{p.label} <b className="text-foreground">{p.n}</b></span>)}
      </div>
    </div>
  );
}

function DayView({ unit }: { unit: string }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const today = vnToday();
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<K3dPerson | null>(null);
  const q = useQuery({ queryKey: k3dKeys.team(uid, unit, date), queryFn: () => readTeam(date, unit), enabled: !!uid && !!unit, staleTime: 20_000, retry: 1 });
  const people = q.data?.people ?? [];
  const c = useMemo(() => {
    const by = (f: (p: K3dPerson) => boolean) => people.filter(f).length;
    return {
      planned: by((p) => p.plan_state === 'planned'), late: by((p) => p.plan_state === 'late'), missed: by((p) => p.plan_state === 'missed' || p.plan_state === 'overdue'), pending: by((p) => p.plan_state === 'pending'), off: by((p) => p.plan_state === 'off'),
      onTime: by((p) => p.close_state === 'on_time'), closeLate: by((p) => p.close_state === 'late'),
      open: by((p) => p.close_state === 'pending' || p.close_state === 'missing'),
    };
  }, [people]);
  const shown = people.filter((p) => {
    const ok = filter === 'all' || (filter === 'missed' && (p.plan_state === 'missed' || p.plan_state === 'overdue')) || (filter === 'late_plan' && p.plan_state === 'late') || (filter === 'pending' && p.plan_state === 'pending')
      || (filter === 'extra' && p.late_added > 0) || (filter === 'not_closed' && (p.close_state === 'pending' || p.close_state === 'missing'))
      || (filter === 'late_close' && p.close_state === 'late');
    return ok && p.full_name.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'));
  });

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="min-w-0 flex-1"><DateNav date={date} today={today} max={addDays(today, 1)} onChange={setDate} /></div>
        <Button variant="outline" size="icon" className="h-auto w-11 shrink-0 rounded-2xl" aria-label="Làm mới" onClick={() => q.refetch()} disabled={q.isFetching}><RefreshCw className={cn('h-4 w-4', q.isFetching && 'animate-spin')} /></Button>
      </div>
      {q.data && <div className="space-y-3 rounded-2xl border bg-card p-3">
        <div><p className="mb-1.5 text-sm font-semibold">Lập kế hoạch</p>
          <Bar parts={[{ n: c.planned, cls: 'bg-emerald-500', label: 'Đúng hạn' }, { n: c.late, cls: 'bg-amber-400', label: 'Lập muộn' }, { n: c.missed, cls: 'bg-red-500', label: 'Không lập' }, { n: c.pending, cls: 'bg-slate-300 dark:bg-slate-600', label: 'Chưa lập' }, { n: c.off, cls: 'bg-slate-200 dark:bg-slate-800', label: 'Nghỉ' }]} /></div>
        <div><p className="mb-1.5 text-sm font-semibold">Tổng kết</p>
          <Bar parts={[{ n: c.onTime, cls: 'bg-emerald-500', label: 'Đúng hạn' }, { n: c.closeLate, cls: 'bg-amber-400', label: 'Muộn' }, { n: c.open, cls: 'bg-slate-300 dark:bg-slate-600', label: 'Chưa tổng kết' }]} /></div>
      </div>}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={cn('rounded-full border px-3 py-1.5 text-xs', filter === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-muted-foreground')}>{FILTERS[f]}</button>
        ))}
      </div>
      {people.length > 8 && <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm nhân viên…" aria-label="Tìm nhân viên" className="h-10" />}
      {q.isPending && <p className="py-6 text-center text-sm text-muted-foreground">Đang tổng hợp…</p>}
      {q.error && <div role="alert" className="rounded-xl border p-4 text-sm text-destructive">{k3dErr(q.error)} <Button variant="outline" size="sm" onClick={() => q.refetch()}>Thử lại</Button></div>}
      {q.data && !shown.length && <p className="rounded-xl border px-4 py-8 text-center text-sm text-muted-foreground">Không có nhân viên phù hợp.</p>}
      <div className="space-y-2">
        {shown.map((p) => (
          <button key={p.user_id} type="button" onClick={() => setPicked(p)} className="w-full rounded-2xl border bg-card p-3 text-left hover:border-primary/50">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0"><p className="truncate font-semibold">{p.full_name}</p><p className="truncate text-xs text-muted-foreground">{p.unit_name} · {p.position}</p></div>
              <div className="w-16 shrink-0 text-right">
                <p className="text-sm font-semibold tabular-nums">{p.items ? `${p.avg_pct}%` : '—'}</p>
                {p.items > 0 && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', p.avg_pct >= 100 ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${p.avg_pct}%` }} /></div>}
              </div>
            </div>
            {p.focus?.map((f) => <p key={f.title} className="mt-1.5 flex items-center gap-1.5 truncate text-sm"><Star className="h-3.5 w-3.5 shrink-0 fill-violet-500 text-violet-500" /><span className="truncate">{f.title}</span><span className="shrink-0 text-xs text-muted-foreground">{Math.round(f.pct)}%</span></p>)}
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
              <span className={cn('rounded-full border px-2 py-0.5', STATE_TONE[p.plan_state])}>{PLAN_STATE[p.plan_state]}</span>
              <span className={cn('rounded-full border px-2 py-0.5', STATE_TONE[p.close_state])}>{CLOSE_STATE[p.close_state]}</span>
              {p.items > 0 && <span className="rounded-full border px-2 py-0.5 text-muted-foreground">{p.done}/{p.items} việc đạt</span>}
              {p.late_added > 0 && <span className="rounded-full border border-amber-300 px-2 py-0.5 text-amber-700 dark:text-amber-400">{p.late_added} phát sinh</span>}
              {p.vngb > 0 && <span className="rounded-full border px-2 py-0.5 text-muted-foreground">{p.vngb} VNGB</span>}
            </div>
          </button>
        ))}
      </div>
      {picked && <PersonDay person={picked} date={date} onClose={() => setPicked(null)} />}
    </div>
  );
}

function PersonDay({ person, date, onClose }: { person: K3dPerson; date: string; onClose: () => void }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const q = useQuery({ queryKey: k3dKeys.day(uid, person.user_id, date), queryFn: () => readDay(person.user_id, date, person.unit_id), enabled: !!uid });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>{person.full_name}</DialogTitle><DialogDescription>{person.unit_name} · {date.split('-').reverse().join('/')}</DialogDescription></DialogHeader>
        {q.isPending && <p className="py-6 text-center text-sm text-muted-foreground">Đang tải…</p>}
        {q.error && <p className="text-sm text-destructive">{k3dErr(q.error)}</p>}
        {q.data && <div className="space-y-3">
          <DayStatus day={q.data} />
          {q.data.items.length ? <ItemViews items={q.data.items} /> : <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">Chưa lập việc nào.</p>}
        </div>}
      </DialogContent>
    </Dialog>
  );
}
