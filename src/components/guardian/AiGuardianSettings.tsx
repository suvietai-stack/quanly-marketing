import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CheckCircle2, Clock3, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { getGuardianReports } from "@/lib/guardian/guardian.functions";

const statusNames: Record<string, string> = {
  new: "Mới ghi nhận", analyzing: "GPT đang phân tích", analyzed: "Đã phân tích",
  fixing: "Có PR chờ duyệt", resolved: "Đã xác nhận xử lý", failed: "Cần kiểm tra",
};
function draftPrUrl(analysis: string | null) {
  const match = analysis?.match(/https:\/\/github\.com\/suvietai-stack\/quanly-marketing\/pull\/\d+/);
  return match?.[0] || null;
}
export function AiGuardianSettings() {
  const read = useServerFn(getGuardianReports);
  const query = useQuery({
    queryKey: ["base-ai-guardian", "private-errors"],
    queryFn: () => read(),
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });
  const issues = query.data ?? [];
  const open = issues.filter(x => x.status !== "resolved");
  const critical = open.filter(x => x.severity === "critical" || x.severity === "high");
  return <section className="space-y-4" aria-label="AI Guardian">
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold">AI Guardian · Trung tâm lỗi</h2>
        <p className="text-sm text-muted-foreground">Báo cáo lỗi riêng tư từ Base. Dữ liệu tự làm mới mỗi 2 phút.</p>
      </div>
      <Button variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>
        <RefreshCw className="h-4 w-4 mr-2" />Làm mới
      </Button>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {[
        { label: "Mã lỗi ghi nhận", count: issues.length, icon: AlertTriangle },
        { label: "Chưa giải quyết", count: open.length, icon: Clock3 },
        { label: "Ưu tiên xử lý", count: critical.length, icon: ShieldAlert },
        { label: "Đã đánh dấu xử lý", count: issues.length - open.length, icon: CheckCircle2 },
      ].map(item => <Card key={item.label}><CardContent className="p-3 sm:p-4">
        <item.icon className="h-4 w-4 text-muted-foreground" />
        <strong className="block text-2xl mt-2 tabular-nums">{item.count}</strong>
        <span className="text-xs text-muted-foreground">{item.label}</span>
      </CardContent></Card>)}
    </div>
    <div className="rounded-lg border p-3 text-sm text-muted-foreground">
      <strong className="text-foreground">Chế độ giám sát:</strong> Đã chuẩn bị thu thập lỗi JavaScript/Promise.
      Bộ phân tích cần lịch server và cấu hình để hoạt động 30 phút một lần. Không tự xác nhận một lỗi đã sửa nếu chưa kiểm thử.
    </div>
    {query.isLoading && <p className="text-sm text-muted-foreground">Đang tải báo cáo…</p>}
    {query.isError && <p role="alert" className="text-sm text-destructive">{query.error instanceof Error ? query.error.message : "Không thể tải dữ liệu"}</p>}
    {query.isSuccess && issues.length === 0 && <p className="rounded-lg border p-4 text-sm text-muted-foreground">Chưa có lỗi được ghi nhận, hoặc bộ thu thập chưa hoạt động.</p>}
    <div className="space-y-2">
      {issues.map(issue => <div key={issue.id} className="rounded-lg border p-3 space-y-2">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-xs text-muted-foreground">ERR-{issue.id.slice(0, 8).toUpperCase()} · {new Date(issue.first_seen).toLocaleString("vi-VN")}</span>
          <div className="flex gap-1"><Badge variant={issue.status === "failed" ? "destructive" : "secondary"}>{statusNames[issue.status] || issue.status}</Badge>
            <Badge variant="outline">{issue.severity}</Badge></div>
        </div>
        <p className="text-sm font-medium break-words">{issue.route} · {issue.error_code}</p>
        <p className="text-xs text-muted-foreground">Số lượt: {issue.occurrences} · Lần cuối: {new Date(issue.last_seen).toLocaleString("vi-VN")}</p>
        {issue.analysis && <p className="rounded bg-muted/50 p-2 text-sm whitespace-pre-line break-words">{issue.analysis}</p>}
        {draftPrUrl(issue.analysis) && <a href={draftPrUrl(issue.analysis)!} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline underline-offset-2">Xem bản sửa GitHub đang chờ duyệt</a>}
      </div>)}
    </div>
    <p className="text-xs text-muted-foreground">Báo cáo dùng dữ liệu riêng tư trong Supabase của Base, không gửi log hoặc thông tin khách hàng lên GitHub.</p>
  </section>;
}
