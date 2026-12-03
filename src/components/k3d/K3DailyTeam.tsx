import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { addDays, vnToday } from '@/lib/okr/logic';
import { k3dErr, k3dKeys, readDay, readTeam, type K3dPerson } from '@/lib/k3d/api';
import { CLOSE_STATUS, PLAN_STATE, planState, type K3dPlanState, type K3dTiming } from '@/lib/k3d/logic';
import { DateNav, DayStatus, ItemList } from './K3Daily';
import { SHEET } from './sheet';

type Filter = 'all' | 'missed' | 'extra' | 'no_close' | 'late_close';
const FILTERS: Record<Filter, string> = { all: 'Tất cả', missed: 'Không lập kế hoạch', extra: 'Có việc phát sinh', no_close: 'Chưa tổng kết', late_close: 'Tổng kết muộn' };
const PLAN_BADGE: Record<K3dPlanState, string> = {
  pending: 'border-slate-200 text-muted-foreground dark:border-slate-800',
  planned: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  missed: 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300',
};
const BADGE: Record<K3dTiming, string> = {
  none: 'border-slate-200 text-muted-foreground dark:border-slate-800',
  on_time: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
  late: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300',
};

/** Theo dõi 3K hằng ngày của nhân viên trong phạm vi quản lý. */
export function K3DailyTeam({ unit, units, canCompany, onUnitChange }: {
  unit: string; units: { id: string; name: string; block_name: string }[]; canCompany: boolean; onUnitChange: (u: string) => void;
}) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const today = vnToday();
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<K3dPerson | null>(null);
  const q = useQuery({ queryKey: k3dKeys.team(uid, unit, date), queryFn: () => readTeam(date, unit), enabled: !!uid && !!unit, staleTime: 20_000, retry: 1 });
  const due = q.data?.plan_due ?? '';
  const people = (q.data?.people ?? []).map((p) => ({ ...p, plan: planState(p.first_planned_at, due) }));
  const stats = useMemo(() => ({
    planned: people.filter((p) => p.plan === 'planned').length,
    missed: people.filter((p) => p.plan === 'missed').length,
    pending: people.filter((p) => p.plan === 'pending').length,
    closed: people.filter((p) => p.close_status !== 'none').length,
  }), [people]);
  const shown = people.filter((p) => {
    const ok = filter === 'all' || (filter === 'missed' && p.plan === 'missed') || (filter === 'extra' && p.late_added > 0)
      || (filter === 'no_close' && p.items > 0 && p.close_status === 'none') || (filter === 'late_close' && p.close_status === 'late');
    return ok && p.full_name.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'));
  });

  return (
    <div className="space-y-3">
      <DateNav date={date} today={today} max={addDays(today, 1)} onChange={setDate} />
      <div className="flex gap-2">
        <select aria-label="Phạm vi" value={unit} onChange={(e) => onUnitChange(e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-3 text-sm">
          {canCompany && <option value="org-company">Toàn công ty</option>}
          {units.map((u) => <option key={u.id} value={u.id}>{u.block_name === u.name ? u.name : `${u.block_name} · ${u.name}`}</option>)}
        </select>
        <Button variant="outline" size="icon" className="h-10 w-10 shrink-0" aria-label="Làm mới" onClick={() => q.refetch()} disabled={q.isFetching}><RefreshCw className={cn('h-4 w-4', q.isFetching && 'animate-spin')} /></Button>
      </div>
      {q.data && <div className="grid grid-cols-4 gap-2 text-center">
        {[['Đã lập KH', stats.planned, 'text-emerald-600'], stats.pending ? ['Chưa lập', stats.pending, 'text-muted-foreground'] : ['Không lập KH', stats.missed, 'text-red-600'], ['Phát sinh', people.filter((p) => p.late_added > 0).length, 'text-amber-600'], ['Đã tổng kết', stats.closed, 'text-primary']].map(([l, v, c]) => (
          <div key={l as string} className="rounded-xl border bg-card px-1 py-2"><p className={cn('text-xl font-bold tabular-nums', c as string)}>{v}</p><p className="text-[11px] text-muted-foreground">{l}</p></div>
        ))}
      </div>}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-xs', filter === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-background text-muted-foreground')}>{FILTERS[f]}</button>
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
              <p className="shrink-0 text-sm font-semibold tabular-nums">{p.items ? `${p.avg_pct}%` : '—'}</p>
            </div>
            {p.focus && <p className="mt-2 flex items-center gap-1.5 truncate text-sm"><Star className="h-3.5 w-3.5 shrink-0 fill-violet-500 text-violet-500" /><span className="truncate">{p.focus.title}</span><span className="shrink-0 text-xs text-muted-foreground">{Math.round(p.focus.pct)}%</span></p>}
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
              <span className={cn('rounded-full border px-2 py-0.5', PLAN_BADGE[p.plan])}>{PLAN_STATE[p.plan]}</span>
              <span className={cn('rounded-full border px-2 py-0.5', BADGE[p.close_status])}>{CLOSE_STATUS[p.close_status]}</span>
              {p.items > 0 && <span className="rounded-full border px-2 py-0.5 text-muted-foreground">{p.done}/{p.items} việc xong</span>}
              {p.late_added > 0 && <span className="rounded-full border border-amber-300 px-2 py-0.5 text-amber-700 dark:text-amber-400">{p.late_added} việc phát sinh</span>}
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
          {q.data.items.length ? <ItemList items={q.data.items} /> : <p className="rounded-xl border border-dashed py-8 text-center text-sm text-muted-foreground">Chưa lập việc nào.</p>}
        </div>}
      </DialogContent>
    </Dialog>
  );
}
