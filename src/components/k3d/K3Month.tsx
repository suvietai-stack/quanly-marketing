import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { addMonths, monthLabel, monthStart, vnToday } from '@/lib/okr/logic';
import { k3dErr, k3dKeys, readMonth, type K3dMonthPerson } from '@/lib/k3d/api';
import { CLOSE_STATE, PLAN_STATE, dayCell, scoreBar, scoreTone } from '@/lib/k3d/logic';

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);

function MonthNav({ month, onChange }: { month: string; onChange: (m: string) => void }) {
  const cur = monthStart(vnToday());
  return (
    <div className="flex items-center gap-2 rounded-2xl border bg-card p-1.5">
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Tháng trước" onClick={() => onChange(addMonths(month, -1))}><ChevronLeft /></Button>
      <p className="flex-1 text-center text-sm font-semibold">{monthLabel(month)}</p>
      <Button variant="ghost" size="icon" className="h-10 w-10" aria-label="Tháng sau" disabled={month >= cur} onClick={() => onChange(addMonths(month, 1))}><ChevronRight /></Button>
    </div>
  );
}

/** Dải ô từng ngày trong tháng — nhìn nhanh nhịp kỷ luật. */
function DayStrip({ p, compact = false }: { p: K3dMonthPerson; compact?: boolean }) {
  return (
    <div className="flex flex-wrap gap-[3px]" aria-label="Lịch 3K trong tháng">
      {p.days.map((d) => (
        <span key={d.d} title={`${d.d.slice(8)}/${d.d.slice(5, 7)}: ${PLAN_STATE[d.p]} · ${CLOSE_STATE[d.c]}${d.n ? ` · ${d.n} việc${d.pct != null ? `, ${d.pct}%` : ''}` : ''}`}
          className={cn('inline-block rounded-[3px]', compact ? 'h-3 w-3' : 'h-4 w-4', dayCell(d.p, d.c))} />
      ))}
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
      {[['bg-emerald-500', 'Lập + tổng kết đúng'], ['bg-amber-400', 'Thiếu một phần'], ['bg-red-500', 'Không lập / không tổng kết'], ['bg-slate-200 dark:bg-slate-800', 'Nghỉ']].map(([c, l]) => (
        <span key={l} className="inline-flex items-center gap-1"><span className={cn('h-2.5 w-2.5 rounded-[3px]', c)} />{l}</span>
      ))}
    </div>
  );
}

function ScoreRing({ score, size = 64 }: { score: number | null; size?: number }) {
  const v = score ?? 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
        <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-muted" strokeWidth="3.5" />
        {score != null && <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${v} 100`}
          className={v >= 90 ? 'stroke-emerald-500' : v >= 70 ? 'stroke-amber-500' : 'stroke-red-500'} />}
      </svg>
      <span className={cn('absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums', scoreTone(score))}>{score ?? '—'}</span>
    </div>
  );
}

/** Thẻ "Tháng này của tôi" dưới danh sách việc. */
export function MyMonth() {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const month = monthStart(vnToday());
  const q = useQuery({ queryKey: k3dKeys.month(uid, 'me', month), queryFn: () => readMonth(month, null), enabled: !!uid, staleTime: 60_000 });
  const p = q.data?.people[0];
  if (!p) return null;
  return (
    <div className="rounded-2xl border bg-card p-3">
      <div className="flex items-center gap-3">
        <ScoreRing score={p.score} size={56} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Điểm kỷ luật 3K · {monthLabel(month)}</p>
          <p className="text-xs text-muted-foreground">Lập đúng hạn {p.planned}/{p.plan_days} ngày · Tổng kết đúng hạn {p.closed_on_time}/{p.close_days}
            {p.missed + p.not_closed > 0 && <span className="text-red-600"> · {p.missed + p.not_closed} lỗi</span>}</p>
        </div>
      </div>
      <div className="mt-3"><DayStrip p={p} compact /></div>
    </div>
  );
}

type Sort = 'score' | 'name' | 'missed';

/** Báo cáo tháng cho quản lý: điểm kỷ luật, tỷ lệ lập/tổng kết, lịch từng người. */
export function K3MonthBoard({ unit }: { unit: string }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const [month, setMonth] = useState(monthStart(vnToday()));
  const [sort, setSort] = useState<Sort>('score');
  const [showRule, setShowRule] = useState(false);
  const q = useQuery({ queryKey: k3dKeys.month(uid, unit, month), queryFn: () => readMonth(month, unit), enabled: !!uid && !!unit, staleTime: 60_000, retry: 1 });
  const people = useMemo(() => {
    const list = [...(q.data?.people ?? [])];
    if (sort === 'name') list.sort((a, b) => a.full_name.localeCompare(b.full_name, 'vi'));
    else if (sort === 'missed') list.sort((a, b) => (b.missed + b.not_closed) - (a.missed + a.not_closed));
    else list.sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
    return list;
  }, [q.data, sort]);
  const tot = useMemo(() => {
    const all = q.data?.people ?? [];
    const s = (k: keyof K3dMonthPerson) => all.reduce((x, p) => x + Number(p[k] ?? 0), 0);
    const scored = all.filter((p) => p.score != null);
    const withPct = all.filter((p) => p.avg_pct != null);
    return {
      score: scored.length ? Math.round(scored.reduce((x, p) => x + (p.score ?? 0), 0) / scored.length) : null,
      plan: pct(s('planned'), s('plan_days')), close: pct(s('closed_on_time'), s('close_days')),
      done: withPct.length ? Math.round(withPct.reduce((x, p) => x + (p.avg_pct ?? 0), 0) / withPct.length) : null,
      missed: s('missed'), planLate: s('plan_late'), late: s('closed_late'), notClosed: s('not_closed'), extra: s('extra'),
    };
  }, [q.data]);

  return (
    <div className="space-y-3">
      <MonthNav month={month} onChange={setMonth} />
      {q.isPending && <p className="py-6 text-center text-sm text-muted-foreground">Đang tổng hợp tháng…</p>}
      {q.error && <div role="alert" className="rounded-xl border p-4 text-sm text-destructive">{k3dErr(q.error)} <Button variant="outline" size="sm" onClick={() => q.refetch()}>Thử lại</Button></div>}
      {q.data && <>
        <div className="rounded-2xl border bg-card p-3">
          <div className="flex items-center gap-3">
            <ScoreRing score={tot.score} size={72} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Điểm kỷ luật 3K trung bình</p>
              <p className="text-xs text-muted-foreground">{q.data.people.length} nhân sự · tính đến {q.data.last.split('-').reverse().join('/')}</p>
              <button type="button" className="mt-1 inline-flex items-center gap-1 text-xs text-primary" onClick={() => setShowRule((v) => !v)}><Info className="h-3.5 w-3.5" />Cách tính</button>
            </div>
          </div>
          {showRule && <p className="mt-2 rounded-lg bg-muted/60 p-2 text-xs text-muted-foreground">
            Điểm = (số ngày lập kế hoạch đúng hạn + số ngày tổng kết đúng hạn + ½ số ngày tổng kết muộn) ÷ (số ngày phải lập + số ngày phải tổng kết) × 100.
            Không tính ngày nghỉ theo lịch phòng, ngày nghỉ phép đã duyệt và ngày trước khi phòng bắt đầu áp dụng.</p>}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[['Lập KH đúng hạn', tot.plan], ['Tổng kết đúng hạn', tot.close], ['Hoàn thành việc', tot.done]].map(([l, v]) => (
              <div key={l as string} className="rounded-xl bg-muted/50 px-1 py-2">
                <p className={cn('text-lg font-bold tabular-nums', scoreTone(v as number | null))}>{v == null ? '—' : `${v}%`}</p>
                <p className="text-[11px] leading-tight text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
            {[['Không lập', tot.missed, 'text-red-600'], ['Lập muộn', tot.planLate, 'text-amber-600'], ['Không tổng kết', tot.notClosed, 'text-red-600'], ['Tổng kết muộn', tot.late, 'text-amber-600'], ['Việc phát sinh', tot.extra, 'text-muted-foreground']].map(([l, v, c]) => (
              <div key={l as string} className="rounded-xl border px-1 py-1.5">
                <p className={cn('text-base font-bold tabular-nums', Number(v) > 0 ? (c as string) : 'text-muted-foreground')}>{v}</p>
                <p className="text-[10px] leading-tight text-muted-foreground">{l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <Legend />
          <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 shrink-0 rounded-lg border bg-background px-2 text-xs">
            <option value="score">Điểm thấp trước</option><option value="missed">Nhiều lỗi trước</option><option value="name">Theo tên</option>
          </select>
        </div>
        {!people.length && <p className="rounded-xl border px-4 py-8 text-center text-sm text-muted-foreground">Không có nhân sự trong phạm vi.</p>}
        <div className="space-y-2">
          {people.map((p) => (
            <div key={p.user_id} className="rounded-2xl border bg-card p-3">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.full_name}</p>
                  <p className="truncate text-xs text-muted-foreground">{p.unit_name}{p.position ? ` · ${p.position}` : ''}</p>
                </div>
                <div className="w-20 shrink-0 text-right">
                  <p className={cn('text-lg font-bold leading-none tabular-nums', scoreTone(p.score))}>{p.score ?? '—'}</p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn('h-full rounded-full', scoreBar(p.score))} style={{ width: `${p.score ?? 0}%` }} /></div>
                </div>
              </div>
              <div className="mt-2.5"><DayStrip p={p} /></div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-full border px-2 py-0.5">Lập đúng hạn {p.planned}/{p.plan_days}</span>
                <span className="rounded-full border px-2 py-0.5">Tổng kết {p.closed_on_time}/{p.close_days}</span>
                {p.missed > 0 && <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{p.missed} ngày không lập</span>}
                {(p.plan_late ?? 0) > 0 && <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">{p.plan_late} ngày lập muộn</span>}
                {p.not_closed > 0 && <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">{p.not_closed} ngày không tổng kết</span>}
                {p.closed_late > 0 && <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300">{p.closed_late} ngày tổng kết muộn</span>}
                {p.avg_pct != null && <span className="rounded-full border px-2 py-0.5 text-muted-foreground">Hoàn thành TB {p.avg_pct}%</span>}
              </div>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}
