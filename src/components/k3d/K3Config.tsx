import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { deleteConfig, k3dErr, k3dKeys, readConfig, saveConfig, type K3dConfigRow } from '@/lib/k3d/api';
import { WEEKDAYS } from '@/lib/k3d/logic';
import { SHEET } from './sheet';

const daysText = (d: number[]) => WEEKDAYS.filter((w) => d.includes(w.v)).map((w) => w.l).join(', ');

/** Cài giờ 3K theo phòng ban: phòng chưa cài dùng cấu hình của cấp trên, cuối cùng là mặc định. */
export function K3ConfigSheet({ onClose }: { onClose: () => void }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const q = useQuery({ queryKey: k3dKeys.config(uid), queryFn: readConfig, enabled: !!uid });
  const [edit, setEdit] = useState<K3dConfigRow | null>(null);
  const data = q.data;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={SHEET}>
        <DialogHeader><DialogTitle>Cài đặt giờ 3K</DialogTitle>
          <DialogDescription>Mỗi phòng/khối có thể đặt giờ riêng. Phòng chưa cài sẽ theo khối, khối chưa cài theo mặc định.</DialogDescription></DialogHeader>
        {q.isPending && <p className="py-6 text-center text-sm text-muted-foreground">Đang tải…</p>}
        {q.error && <p className="text-sm text-destructive">{k3dErr(q.error)}</p>}
        {data && !edit && <div className="space-y-2">
          {data.rows.map((r) => (
            <div key={r.unit_id} className="flex items-start gap-2 rounded-xl border p-3">
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">{r.unit_name ?? r.unit_id}</p>
                <p className="text-xs text-muted-foreground">Lập trước {r.plan_by} · Chốt trước {r.close_by === '24:00' ? '24h' : r.close_by}</p>
                <p className="text-xs text-muted-foreground">Ngày làm: {daysText(r.work_days)} · Áp dụng từ {r.start_from.split('-').reverse().join('/')}</p>
                <p className="text-xs text-muted-foreground">Nhắc: {[r.remind_plan && `lập ${r.remind_plan}`, r.remind_close.length && `tổng kết ${r.remind_close.join(', ')}`].filter(Boolean).join(' · ') || 'không nhắc'}</p>
              </div>
              {data.can_edit && <Button variant="ghost" size="icon" aria-label="Sửa" onClick={() => setEdit(r)}><Pencil className="h-4 w-4" /></Button>}
            </div>
          ))}
          {data.can_edit && <Button variant="outline" className="w-full" onClick={() => {
            const d = data.rows.find((r) => r.unit_id === 'default')!;
            setEdit({ ...d, unit_id: '', unit_name: '' });
          }}><Plus className="mr-1 h-4 w-4" />Cài riêng cho một phòng/khối</Button>}
          {!data.can_edit && <p className="text-xs text-muted-foreground">Chỉ người có quyền cấu hình 3K mới sửa được.</p>}
        </div>}
        {data && edit && <ConfigForm row={edit} units={data.units.filter((u) => edit.unit_id || !data.rows.some((r) => r.unit_id === u.id))}
          onDone={() => setEdit(null)} />}
      </DialogContent>
    </Dialog>
  );
}

function ConfigForm({ row, units, onDone }: { row: K3dConfigRow; units: { id: string; name: string; kind: string }[]; onDone: () => void }) {
  const uid = useAuth((s) => s.currentUserId) ?? '';
  const qc = useQueryClient();
  const [r, setR] = useState<K3dConfigRow>({ ...row, remind_close: [...row.remind_close] });
  const set = <K extends keyof K3dConfigRow>(k: K, v: K3dConfigRow[K]) => setR((x) => ({ ...x, [k]: v }));
  const fullDay = r.close_by === '24:00';
  const refresh = () => { void qc.invalidateQueries({ queryKey: k3dKeys.config(uid) }); void qc.invalidateQueries({ queryKey: ['k3d-day'] }); void qc.invalidateQueries({ queryKey: ['k3d-team'] }); void qc.invalidateQueries({ queryKey: ['k3d-month'] }); };
  const save = useMutation({ mutationFn: () => saveConfig(r), onSuccess: () => { toast.success('Đã lưu giờ 3K'); refresh(); onDone(); }, onError: (e) => toast.error(k3dErr(e)) });
  const del = useMutation({ mutationFn: () => deleteConfig(r.unit_id), onSuccess: () => { toast.success('Đã bỏ cài riêng — phòng sẽ theo cấp trên'); refresh(); onDone(); }, onError: (e) => toast.error(k3dErr(e)) });
  const isNew = !row.unit_id;
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (r.unit_id) save.mutate(); }}>
      <div className="space-y-1.5"><Label>Phòng / khối</Label>
        {isNew ? <select className="h-11 w-full rounded-xl border bg-background px-3 text-sm" value={r.unit_id} onChange={(e) => set('unit_id', e.target.value)}>
          <option value="">— Chọn —</option>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select> : <p className="text-sm font-semibold">{row.unit_name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5"><Label htmlFor="cfg-plan">Hạn lập kế hoạch</Label><Input id="cfg-plan" type="time" value={r.plan_by} onChange={(e) => set('plan_by', e.target.value)} className="h-11" /></div>
        <div className="space-y-1.5"><Label htmlFor="cfg-close">Hạn chốt sổ</Label>
          <Input id="cfg-close" type="time" disabled={fullDay} value={fullDay ? '23:59' : r.close_by} onChange={(e) => set('close_by', e.target.value)} className="h-11" />
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={fullDay} onChange={(e) => set('close_by', e.target.checked ? '24:00' : '18:00')} />Hết ngày (24h)</label>
        </div>
      </div>
      <div className="space-y-1.5"><Label>Ngày làm việc</Label>
        <div className="flex flex-wrap gap-1.5">{WEEKDAYS.map((w) => {
          const on = r.work_days.includes(w.v);
          return <button key={w.v} type="button" aria-pressed={on} onClick={() => set('work_days', on ? r.work_days.filter((x) => x !== w.v) : [...r.work_days, w.v].sort())}
            className={cn('h-10 w-11 rounded-xl border text-sm', on ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground')}>{w.l}</button>;
        })}</div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1.5"><Label htmlFor="cfg-rp">Nhắc lập lúc</Label><Input id="cfg-rp" type="time" value={r.remind_plan ?? ''} onChange={(e) => set('remind_plan', e.target.value || null)} className="h-11" /></div>
        <div className="space-y-1.5"><Label htmlFor="cfg-start">Áp dụng từ ngày</Label><Input id="cfg-start" type="date" value={r.start_from} onChange={(e) => set('start_from', e.target.value)} className="h-11" /></div>
      </div>
      <div className="space-y-1.5"><Label>Nhắc tổng kết lúc (tối đa 3 lần)</Label>
        {r.remind_close.map((t, i) => (
          <div key={i} className="flex gap-1.5">
            <Input type="time" value={t} onChange={(e) => set('remind_close', r.remind_close.map((x, j) => (j === i ? e.target.value : x)))} className="h-10" aria-label={`Nhắc tổng kết lần ${i + 1}`} />
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10 shrink-0" aria-label="Bỏ" onClick={() => set('remind_close', r.remind_close.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
          </div>
        ))}
        {r.remind_close.length < 3 && <Button type="button" variant="outline" size="sm" onClick={() => set('remind_close', [...r.remind_close, '17:30'])}><Plus className="mr-1 h-4 w-4" />Thêm giờ nhắc</Button>}
      </div>
      <DialogFooter className="gap-2 max-md:flex-row">
        <Button type="button" variant="ghost" className="max-md:flex-1" onClick={onDone}>Huỷ</Button>
        {!isNew && row.unit_id !== 'default' && <Button type="button" variant="ghost" className="text-destructive max-md:flex-1" disabled={del.isPending} onClick={() => del.mutate()}>Bỏ cài riêng</Button>}
        <Button type="submit" className="h-11 max-md:flex-[2]" disabled={!r.unit_id || !r.work_days.length || save.isPending}>{save.isPending ? 'Đang lưu…' : 'Lưu'}</Button>
      </DialogFooter>
    </form>
  );
}
