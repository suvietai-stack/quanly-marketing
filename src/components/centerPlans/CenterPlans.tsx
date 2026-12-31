import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { FileText, ExternalLink, RefreshCw, Send, Pencil, RotateCcw, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth, useCurrentUser } from '@/lib/auth';
import { googleDocsOk, periodLabel } from '@/lib/biz/documents';
import { bizMilestonesQuery } from '@/lib/biz/queries';
import { BizDeadlineEditor } from '@/components/biz/BizDeadlineEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import {
  CENTER_PLAN_STATUS, centerPlanAccessQuery, centerPlanRowsQuery,
  centerPlanRequestRevision, centerPlanRequestLate, centerPlanReviewLate, centerPlanSave,
  type CenterPlanArea, type CenterPlanPeriod, type CenterPlanRow,
} from '@/lib/centerPlans/queries';

function vnPeriod() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: 'numeric' }).formatToParts(new Date());
  const value = (type: string) => Number(parts.find(p => p.type === type)?.value || 1);
  return { year: value('year'), month: value('month') };
}
function nextPlanPeriod(kind: CenterPlanPeriod, current = vnPeriod()) {
  if (kind === 'year') return { year: current.year + 1, period: 1 };
  if (kind === 'quarter') {
    const quarter = Math.ceil(current.month / 3);
    return { year: current.year + (quarter === 4 ? 1 : 0), period: quarter === 4 ? 1 : quarter + 1 };
  }
  return { year: current.year + (current.month === 12 ? 1 : 0), period: current.month === 12 ? 1 : current.month + 1 };
}
const humanArea: Record<CenterPlanArea, string> = {
  b2b: 'Kinh doanh B2B',
  distribution: 'Phân Phối',
  showroom: 'Showroom', marketing: 'Marketing' };

function PlanStatus({ status }: { status: CenterPlanRow['status'] }) {
  return <Badge variant={status === 'changes' ? 'destructive' : status === 'submitted' || status === 'resubmitted' ? 'secondary' : 'outline'}>
    {CENTER_PLAN_STATUS[status] ?? status}
  </Badge>;
}

const planTime = (v: string | null) => (v ? new Date(v).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : 'Chưa quy định');

/** Plans have only a deadline (owner decision 2026-12-01): on time vs late is
 * judged by the first submission against the configured due milestone. */
function Timeliness({ submitted, due }: { submitted: string | null; due: string | null | undefined }) {
  if (!due) return null;
  const dueAt = Date.parse(due);
  if (submitted) return Date.parse(submitted) <= dueAt
    ? <Badge variant="outline" className="border-success/60 text-success">Nộp đúng hạn</Badge>
    : <Badge variant="destructive">Nộp quá hạn</Badge>;
  return Date.now() > dueAt ? <Badge variant="destructive">Chưa nộp · Quá hạn</Badge> : null;
}

export function CenterPlans({ area }: { area: CenterPlanArea }) {
  const uid = useAuth(s => s.currentUserId) ?? '';
  const {isSuperAdmin} = useCurrentUser();
  const current = vnPeriod();
  const [kind, setKind] = useState<CenterPlanPeriod>('month');
  const [year, setYear] = useState(() => nextPlanPeriod('month', current).year);
  const [period, setPeriod] = useState(() => nextPlanPeriod('month', current).period);
  const [editorOpen, setEditorOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [reviewTarget, setReviewTarget] = useState<CenterPlanRow | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [lateOpen, setLateOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [lateReason, setLateReason] = useState('');
  const qc = useQueryClient();

  const access = useQuery({ ...centerPlanAccessQuery(uid), enabled: !!uid });
  const allowed = access.data?.[area] === true;
  const query = useQuery({ ...centerPlanRowsQuery(uid, area, kind, year, period), enabled: !!uid && allowed });
  const rows = useMemo(() => query.data?.rows ?? [], [query.data]);
  const phase = query.data?.phase;
  // Same biz_deadline_config source that center_plan_phase enforces server-side.
  const milestones = useQuery({ ...bizMilestonesQuery(`plan_${kind}`, year, period), enabled: !!uid && allowed });
  const mine = rows.find(r => r.user_id === uid);
  const others = rows.filter(r => r.user_id !== uid);
  const maxPeriod = kind === 'month' ? 12 : kind === 'quarter' ? 4 : 1;
  const canEdit = !!mine && ['missing', 'draft', 'changes'].includes(mine.status);
  const canSubmit = canEdit;
  const refresh = () => qc.invalidateQueries({ queryKey: ['center-plans', uid, area] });

  const save = useMutation({
    mutationFn: ({ submit }: { submit: boolean }) => {
      if (submit && !googleDocsOk(url)) throw new Error('Vui lòng nhập link Google Docs kế hoạch chính thức.');
      if (url.trim() && !googleDocsOk(url)) throw new Error('Link Google Docs không hợp lệ.');
      return centerPlanSave({ area, kind, year, period, url: url.trim(), notes: notes.trim(), submit, revision: mine?.revision ?? 0 });
    },
    onSuccess: async (_, args) => {
      await refresh();
      toast.success(args.submit ? 'Đã nộp kế hoạch.' : 'Đã lưu bản nháp.');
      setEditorOpen(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const review = useMutation({
    mutationFn: (target: CenterPlanRow) => centerPlanRequestRevision(target.id!, reviewComment.trim(), target.revision),
    onSuccess: async () => {
      await refresh();
      toast.success('Đã gửi yêu cầu chỉnh sửa.');
      setReviewTarget(null);
      setReviewComment('');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const late = useMutation({
    mutationFn: () => centerPlanRequestLate({area,kind,year,period,reason:lateReason.trim()}),
    onSuccess: async () => {
      await refresh();
      setLateOpen(false);
      setLateReason('');
      toast.success('Đã gửi yêu cầu nộp bù cho quản lý.');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const lateReview = useMutation({
    mutationFn: ({id, approve}: {id: string; approve: boolean}) => centerPlanReviewLate(id,approve,''),
    onSuccess: async () => {
      await refresh();
      toast.success('Đã xử lý yêu cầu nộp bù.');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const openEditor = () => {
    if (!canEdit) return;
    setUrl(mine?.url ?? '');
    setNotes(mine?.notes ?? '');
    setEditorOpen(true);
  };
  const changeKind = (value: string) => {
    const next = value as CenterPlanPeriod;
    setKind(next);
    const target = nextPlanPeriod(next);
    setYear(target.year);
    setPeriod(target.period);
  };

  if (access.isPending) return <p role="status" className="text-sm text-muted-foreground">Đang xác minh quyền theo vị trí…</p>;
  if (access.error) return <section role="alert" className="rounded-lg border p-5 space-y-3">
    <p className="text-sm text-destructive">Chưa xác minh được quyền Kế hoạch {humanArea[area]}. Hệ thống có thể chưa cập nhật database.</p>
    <Button variant="outline" onClick={() => void access.refetch()}>Thử lại</Button>
  </section>;
  if (!allowed) return <section role="alert" className="rounded-lg border p-5 text-sm">
    Tài khoản chưa có vị trí đang hiệu lực tại hệ {humanArea[area]} hoặc không có quyền xem kế hoạch trong hệ này.
  </section>;

  return <div className="space-y-5 pb-28 sm:pb-8">
    {access.data && Object.values(access.data).filter(Boolean).length > 1 &&
      <nav aria-label="Chuyển khu vực Kế hoạch" className="flex flex-wrap gap-2 border-b pb-3">
        {access.data.b2b && <Button size="sm" variant={area === 'b2b' ? 'default' : 'outline'} asChild><Link to="/biz/plans">B2B</Link></Button>}
        {access.data.distribution && <Button size="sm" variant={area === 'distribution' ? 'default' : 'outline'} asChild><Link to="/distribution/plans">Phân Phối</Link></Button>}
        {access.data.showroom && <Button size="sm" variant={area === 'showroom' ? 'default' : 'outline'} asChild><Link to="/showroom/plans">Showroom</Link></Button>}
        {access.data.marketing && <Button size="sm" variant={area === 'marketing' ? 'default' : 'outline'} asChild><Link to={"/marketing/plans" as never}>Marketing</Link></Button>}
      </nav>}
    <div className="flex flex-wrap items-center gap-3">
      <Tabs value={kind} onValueChange={changeKind}>
        <TabsList><TabsTrigger value="month">Tháng</TabsTrigger><TabsTrigger value="quarter">Quý</TabsTrigger><TabsTrigger value="year">Năm</TabsTrigger></TabsList>
      </Tabs>
      <Select value={String(year)} onValueChange={v => setYear(Number(v))}>
        <SelectTrigger aria-label="Năm kế hoạch" className="w-28"><SelectValue /></SelectTrigger>
        <SelectContent>{Array.from({ length: 201 }, (_, i) => 2200 - i).map(y =>
          <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
      </Select>
      {maxPeriod > 1 && <Select value={String(period)} onValueChange={v => setPeriod(Number(v))}>
        <SelectTrigger aria-label="Kỳ kế hoạch" className="w-32"><SelectValue /></SelectTrigger>
        <SelectContent>{Array.from({ length: maxPeriod }, (_, i) =>
          <SelectItem key={i + 1} value={String(i + 1)}>{kind === 'month' ? 'Tháng' : 'Quý'} {i + 1}</SelectItem>)}</SelectContent>
      </Select>}
      <Button variant="ghost" size="icon" aria-label="Làm mới" onClick={() => void query.refetch()}><RefreshCw className="h-4 w-4" /></Button>
      {isSuperAdmin && <Button variant="outline" size="sm" onClick={() => setSettingsOpen(true)}><Settings className="mr-2 h-4 w-4" />Cài đặt hạn nộp</Button>}
    </div>

    {query.isPending && <p role="status">Đang tải kế hoạch…</p>}
    {query.error && <div role="alert" className="rounded-lg border p-4 space-y-2">
      <p className="text-sm text-destructive">Không tải được danh sách kế hoạch: {query.error.message}</p>
      <Button variant="outline" onClick={() => void query.refetch()}>Thử lại</Button>
    </div>}
    {query.isSuccess && <>
      <section className="rounded-xl border bg-card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Kế hoạch của tôi</h2>
            <p className="text-sm text-muted-foreground">{periodLabel(kind, year, period)} · {humanArea[area]}</p>
          </div>
          {mine && <PlanStatus status={mine.status} />}
        </div>
        {!mine && !isSuperAdmin && <p role="alert" className="text-sm text-muted-foreground">Không tìm thấy vị trí nộp kế hoạch đang hiệu lực. Kiểm tra Cơ cấu tổ chức.</p>}
        {!mine && isSuperAdmin && <p className="text-sm text-muted-foreground">Quản trị tổng: đang xem đầy đủ nhân sự và kế hoạch của hệ này.</p>}
        {milestones.data && <p className="text-sm text-muted-foreground">Hạn cuối nộp: <strong className="text-foreground">{planTime(milestones.data.due)}</strong> (giờ Việt Nam)</p>}
        {milestones.error && <p role="alert" className="text-xs text-destructive">Chưa tải được lịch nộp. <Button type="button" size="sm" variant="outline" onClick={() => void milestones.refetch()}>Thử lại</Button></p>}
        {mine && <div><Timeliness submitted={mine.first_submitted_at} due={milestones.data?.due} /></div>}
        {mine && !mine.first_submitted_at && milestones.data?.due && Date.now() > Date.parse(milestones.data.due) && <p className="text-xs text-destructive">Đã quá hạn. Vẫn nộp được, kế hoạch sẽ được ghi nhận Nộp quá hạn.</p>}
        {mine?.review_comment && mine.status === 'changes' && <p className="text-sm text-destructive">Yêu cầu chỉnh sửa: {mine.review_comment}</p>}
        {mine?.last_submitted_at && <p className="text-xs text-muted-foreground">Gửi gần nhất: {new Date(mine.last_submitted_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</p>}
        <div className="flex flex-wrap gap-2">
          {canEdit && <Button onClick={openEditor}><Pencil className="mr-2 h-4 w-4" />{mine?.status === 'changes' ? 'Sửa và nộp lại' : mine?.status === 'draft' ? 'Tiếp tục kế hoạch' : 'Tạo kế hoạch'}</Button>}
          {mine?.url && googleDocsOk(mine.url) && <Button variant="outline" asChild><a href={mine.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Mở Google Docs</a></Button>}
        </div>
        <p className="text-xs text-muted-foreground">Kế hoạch nộp bằng Google Docs. Sau khi nộp, chỉ chỉnh sửa được nếu quản lý yêu cầu.</p>
      </section>

      {others.length > 0 && <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Kế hoạch thuộc phạm vi quản lý</h2>
          <div className="flex flex-wrap gap-1"><Badge variant="outline">{others.filter(r => r.first_submitted_at).length}/{others.length} đã nộp</Badge>
          {milestones.data?.due && <Badge variant="outline">{others.filter(r => r.first_submitted_at && Date.parse(r.first_submitted_at) > Date.parse(milestones.data!.due!)).length} nộp quá hạn</Badge>}</div></div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {others.map(row => <div key={row.user_id} className="rounded-xl border bg-card p-4 space-y-3">
            <div className="flex flex-wrap justify-between gap-2"><div className="min-w-0"><p className="font-medium break-words">{row.employee_name}</p><p className="text-xs text-muted-foreground">{row.unit_name}</p></div><div className="flex flex-wrap gap-1"><PlanStatus status={row.status} /><Timeliness submitted={row.first_submitted_at} due={milestones.data?.due} /></div></div>
            {row.last_submitted_at && <p className="text-xs text-muted-foreground">Nộp: {new Date(row.last_submitted_at).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</p>}
            <div className="flex flex-wrap gap-2">
              {row.url && googleDocsOk(row.url) && <Button variant="outline" size="sm" asChild><a href={row.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />Xem kế hoạch</a></Button>}
              {row.can_review && row.id && ['submitted','resubmitted'].includes(row.status) &&
                <Button variant="outline" size="sm" onClick={() => { setReviewTarget(row); setReviewComment(''); }}><RotateCcw className="mr-2 h-4 w-4" />Yêu cầu sửa</Button>}
            </div>
          </div>)}
        </div>
      </section>}
    </>}

    <Dialog open={editorOpen} onOpenChange={v => { if (!save.isPending) setEditorOpen(v); }}>
      <DialogContent className="max-w-lg max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>Kế hoạch {periodLabel(kind, year, period)}</DialogTitle>
          <DialogDescription>Nhập tài liệu chính thức. Có thể lưu nháp trước khi nộp.</DialogDescription></DialogHeader>
        <div className="space-y-3">
          <label className="text-sm font-medium" htmlFor="center-plan-url">Link Google Docs *</label>
          <Input id="center-plan-url" type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://docs.google.com/document/d/…"
            aria-invalid={!!url && !googleDocsOk(url)} />
          <label className="text-sm font-medium block" htmlFor="center-plan-notes">Ghi chú</label>
          <Textarea id="center-plan-notes" value={notes} onChange={e => setNotes(e.target.value)} maxLength={5000} rows={3} />
          <div className="flex flex-wrap gap-2 pt-3 border-t">
            <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate({ submit: false })}><FileText className="mr-2 h-4 w-4" />Lưu nháp</Button>
            <Button disabled={save.isPending || !canSubmit || !googleDocsOk(url)} onClick={() => save.mutate({ submit: true })}><Send className="mr-2 h-4 w-4" />{mine?.status === 'changes' ? 'Nộp lại' : 'Nộp kế hoạch'}</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    <Dialog open={settingsOpen} onOpenChange={v => { setSettingsOpen(v); if (!v) void milestones.refetch(); }}>
      <DialogContent className="max-w-4xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>Cài đặt hạn nộp kế hoạch</DialogTitle>
          <DialogDescription>Áp dụng chung cho Kinh doanh B2B, Phân Phối và Showroom. Nộp sau hạn vẫn được, hệ thống ghi nhận Nộp quá hạn.</DialogDescription></DialogHeader>
        <BizDeadlineEditor planOnly />
      </DialogContent>
    </Dialog>
    <Dialog open={lateOpen} onOpenChange={v => { if (!late.isPending) setLateOpen(v); }}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Xin nộp bù kế hoạch</DialogTitle>
          <DialogDescription>{periodLabel(kind, year, period)} · {humanArea[area]}. Quản lý trong cây tổ chức sẽ xem và xử lý yêu cầu.</DialogDescription></DialogHeader>
        <Textarea aria-label="Lý do xin nộp bù" rows={4} maxLength={2000}
          value={lateReason} onChange={e => setLateReason(e.target.value)}
          placeholder="Trình bày lý do xin nộp bù…" />
        <Button disabled={late.isPending || lateReason.trim().length < 5} onClick={() => late.mutate()}>Gửi yêu cầu</Button>
      </DialogContent>
    </Dialog>
    <Dialog open={!!reviewTarget} onOpenChange={v => { if (!v && !review.isPending) setReviewTarget(null); }}>
      <DialogContent className="max-w-md"><DialogHeader><DialogTitle>Yêu cầu chỉnh sửa kế hoạch</DialogTitle>
        <DialogDescription>{reviewTarget?.employee_name} · {periodLabel(kind, year, period)}</DialogDescription></DialogHeader>
        <Textarea aria-label="Nội dung cần sửa" rows={4} value={reviewComment} maxLength={2000}
          onChange={e => setReviewComment(e.target.value)} placeholder="Ghi rõ nội dung cần chỉnh sửa…" />
        <Button disabled={review.isPending || reviewComment.trim().length < 3} onClick={() => { if (reviewTarget) review.mutate(reviewTarget); }}>Gửi yêu cầu chỉnh sửa</Button>
      </DialogContent>
    </Dialog>
  </div>;
}
