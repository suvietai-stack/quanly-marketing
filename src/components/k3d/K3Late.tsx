import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Check, Clock, RotateCcw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import {
  decideLateUpdate, k3dErr, k3dKeys, lateKeys, readLateRequests, requestLateUpdate,
  type K3dItem, type K3dLateRequest,
} from '@/lib/k3d/api';

const statusNames = { pending: 'Chờ Lead duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' } as const;

function useRefresh() {
  const qc = useQueryClient();
  return () => {
    for (const key of ['k3d-day', 'k3d-team', 'k3d-month', 'k3d-late']) {
      void qc.invalidateQueries({ queryKey: [key] });
    }
  };
}

/** Employee proposes a late value; only the approval RPC can change official results. */
export function K3LateRequestSheet({ item, onClose }: { item: K3dItem; onClose: () => void }) {
  const [value, setValue] = useState(item.result_at ? String(item.current) : '');
  const [ticks, setTicks] = useState<boolean[]>(item.steps.map(x => !!x.d));
  const [note, setNote] = useState(item.note ?? '');
  const [reason, setReason] = useState('');
  const refresh = useRefresh();
  const checklist = item.kind === 'checklist';
  const numberValid = value.trim() !== '' && Number.isFinite(Number(value))
    && (item.kind !== 'done' || [0, 1].includes(Number(value)))
    && (!['increase','money','budget','ratio','percent','max'].includes(item.kind) || Number(value) >= 0);
  const valid = reason.trim().length >= 5 && (checklist || numberValid);
  const m = useMutation({
    mutationFn: () => requestLateUpdate(item.id, checklist ? null : Number(value), checklist ? ticks : null, note, reason),
    onSuccess: () => { toast.success('Đã gửi bổ sung, chờ Lead duyệt.'); refresh(); onClose(); },
    onError: (e) => toast.error(k3dErr(e)),
  });
  return <Dialog open onOpenChange={v => { if (!v && !m.isPending) onClose(); }}>
    <DialogContent className="max-w-md max-h-[90dvh] overflow-y-auto">
      <DialogHeader><DialogTitle>Cập nhật bổ sung</DialogTitle>
        <DialogDescription>{item.title} · Ngày {item.work_date.split('-').reverse().join('/')}. Kết quả chính thức chỉ thay đổi khi Lead duyệt.</DialogDescription></DialogHeader>
      <div className="space-y-3">
        {checklist ? item.steps.map((step,i) => <label key={i} className="flex items-center gap-3 rounded-lg border p-3 text-sm">
          <input type="checkbox" checked={ticks[i] ?? false} onChange={() => setTicks(v => v.map((x,n) => n===i ? !x : x))} />
          {step.t}
        </label>) : <div className="space-y-1">
          <label htmlFor="late-value" className="text-sm font-medium">Kết quả bổ sung</label>
          <Input id="late-value" type="number" inputMode="decimal" step="any" value={value}
            onChange={e => setValue(e.target.value)} placeholder="Nhập kết quả thực tế" />
          {item.kind === 'done' && <p className="text-xs text-muted-foreground">0 = chưa hoàn thành; 1 = hoàn thành.</p>}
        </div>}
        <div className="space-y-1"><label htmlFor="late-note" className="text-sm font-medium">Ghi chú kết quả</label>
          <Textarea id="late-note" value={note} onChange={e => setNote(e.target.value)} maxLength={2000} rows={2}/></div>
        <div className="space-y-1"><label htmlFor="late-reason" className="text-sm font-medium">Lý do cập nhật muộn *</label>
          <Textarea id="late-reason" value={reason} onChange={e => setReason(e.target.value)}
            maxLength={2000} rows={3} placeholder="Giải thích vì sao chưa cập nhật trước 24h…" /></div>
      </div>
      <DialogFooter><Button variant="outline" onClick={onClose} disabled={m.isPending}>Hủy</Button>
        <Button disabled={!valid || m.isPending} onClick={() => m.mutate()}>
          {m.isPending ? 'Đang gửi…' : 'Gửi Lead duyệt'}
        </Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}

/** One approved-scope inbox for both direct leads and the employee's own requests. */
export function K3LateInbox({ date = null, managerView = false }: { date?: string | null; managerView?: boolean }) {
  const uid = useAuth(s => s.currentUserId) ?? '';
  const refresh = useRefresh();
  const q = useQuery({ queryKey: lateKeys.list(uid, date), queryFn: () => readLateRequests(date), enabled: !!uid, staleTime: 20_000 });
  const [pick, setPick] = useState<{ row: K3dLateRequest; approve: boolean } | null>(null);
  const [comment, setComment] = useState('');
  const action = useMutation({
    mutationFn: () => decideLateUpdate(pick!.row.id, pick!.approve, comment),
    onSuccess: () => { toast.success(pick?.approve ? 'Đã duyệt bổ sung.' : 'Đã từ chối bổ sung.'); refresh(); setPick(null); setComment(''); },
    onError: e => toast.error(k3dErr(e)),
  });
  const items = useMemo(() => (q.data ?? []).filter(r => managerView
    ? r.status === 'pending' && r.can_decide
    : r.user_id === uid), [q.data, managerView, uid]);
  if (q.isPending) return <p className="text-xs text-muted-foreground">Đang kiểm tra yêu cầu bổ sung…</p>;
  if (q.error) return <div role="alert" className="flex flex-wrap items-center gap-2 text-xs text-destructive">
    Không đọc được yêu cầu bổ sung. <Button variant="outline" size="sm" onClick={() => void q.refetch()}>Thử lại</Button>
  </div>;
  if (!items.length) return managerView ? null : <p className="text-xs text-muted-foreground">Chưa có yêu cầu cập nhật bổ sung.</p>;
  return <section className="space-y-2" aria-label={managerView ? 'Duyệt bổ sung 3K' : 'Yêu cầu bổ sung của tôi'}>
    <h3 className="flex items-center gap-2 text-sm font-semibold">
      <Clock className="h-4 w-4" />{managerView ? `Bổ sung 3K chờ duyệt (${items.length})` : 'Yêu cầu bổ sung'}
    </h3>
    <div className="grid gap-2 sm:grid-cols-2">
      {items.map(r => <div key={r.id} className="rounded-xl border bg-card p-3 text-sm space-y-2">
        <div className="flex flex-wrap justify-between gap-2">
          <p className="min-w-0 break-words font-medium">{managerView && <>{r.employee_name} · </>}{r.item_title}</p>
          <Badge variant={r.status === 'rejected' ? 'destructive' : 'secondary'}>{statusNames[r.status]}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{r.work_date.split('-').reverse().join('/')} · {r.kind === 'checklist'
          ? `Checklist: ${r.proposed_steps?.filter(Boolean).length ?? 0}/${r.proposed_steps?.length ?? 0}`
          : `Đang ghi: ${r.current} → đề nghị: ${r.proposed_current}`}</p>
        <p className="text-xs break-words">Lý do: {r.reason}</p>
        {r.review_comment && <p className="text-xs text-muted-foreground">Phản hồi: {r.review_comment}</p>}
        {managerView && <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => { setPick({row:r,approve:true}); setComment(''); }}>
            <Check className="mr-1 h-4 w-4" />Duyệt
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setPick({row:r,approve:false}); setComment(''); }}>
            <X className="mr-1 h-4 w-4" />Từ chối
          </Button>
        </div>}
      </div>)}
    </div>
    {pick && <Dialog open onOpenChange={v => { if (!v && !action.isPending) setPick(null); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>{pick.approve ? 'Duyệt' : 'Từ chối'} cập nhật bổ sung</DialogTitle>
          <DialogDescription>{pick.row.employee_name} · {pick.row.item_title}. Quyết định được lưu lịch sử; bản chốt gốc không thay đổi.</DialogDescription></DialogHeader>
        <Textarea aria-label="Ghi chú phản hồi" rows={3} maxLength={2000} value={comment}
          onChange={e => setComment(e.target.value)} placeholder="Ghi chú cho nhân viên (không bắt buộc)…" />
        <DialogFooter><Button variant="outline" disabled={action.isPending} onClick={() => setPick(null)}>Hủy</Button>
          <Button disabled={action.isPending} onClick={() => action.mutate()}>
            <RotateCcw className="mr-1 h-4 w-4" />Xác nhận
          </Button></DialogFooter>
      </DialogContent>
    </Dialog>}
  </section>;
}
