import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Clock3, ExternalLink, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type GithubIssue = {
  number: number;
  title: string;
  html_url: string;
  state: "open" | "closed";
  created_at: string;
  updated_at: string;
  labels: { name: string }[];
  pull_request?: unknown;
};

const REPO = "suvietai-stack/quanly-marketing";
const ISSUE_QUERY = "https://api.github.com/repos/" + REPO + "/issues?state=all&labels=base-bug&sort=updated&per_page=100";

async function loadReports(): Promise<GithubIssue[]> {
  const response = await fetch(ISSUE_QUERY, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error("Không tải được báo cáo lỗi từ GitHub (" + response.status + ")");
  const data = await response.json() as GithubIssue[];
  return data.filter(x => !x.pull_request);
}

function level(issue: GithubIssue) {
  const tags = issue.labels.map(x => x.name);
  return tags.includes("critical") ? "Nghiêm trọng" : tags.includes("high") ? "Cao" : tags.includes("medium") ? "Trung bình" : "Chưa phân loại";
}

/** Read-only dashboard. Never expose GitHub tokens, OpenAI keys or internal logs to the browser. */
export function AiGuardianSettings() {
  const query = useQuery({
    queryKey: ["base-ai-guardian", "issues"],
    queryFn: loadReports,
    staleTime: 60_000,
    refetchInterval: 120_000,
    retry: 1,
  });
  const issues = query.data ?? [];
  const open = issues.filter(x => x.state === "open");
  const critical = open.filter(x => x.labels.some(l => ["critical", "high"].includes(l.name)));
  return <section className="space-y-4" aria-label="AI Guardian">
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold">AI Guardian · Trung tâm lỗi</h2>
        <p className="text-sm text-muted-foreground">Theo dõi từng lỗi từ GitHub Issues, cập nhật dữ liệu mỗi 2 phút. Đây không phải bộ đếm lỗi toàn Base.</p>
      </div>
      <Button variant="outline" size="sm" disabled={query.isFetching} onClick={() => void query.refetch()}>
        <RefreshCw className="h-4 w-4 mr-2" />Làm mới
      </Button>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {[
        { label: "Tổng số lỗi đã ghi nhận", count: issues.length, icon: AlertTriangle },
        { label: "Chưa đóng", count: open.length, icon: Clock3 },
        { label: "Ưu tiên xử lý", count: critical.length, icon: ShieldAlert },
        { label: "Issue đã đóng", count: issues.length - open.length, icon: CheckCircle2 },
      ].map(item => <Card key={item.label}><CardContent className="p-3 sm:p-4">
        <item.icon className="h-4 w-4 text-muted-foreground" />
        <strong className="block text-2xl mt-2 tabular-nums">{item.count}</strong>
        <span className="text-xs text-muted-foreground">{item.label}</span>
      </CardContent></Card>)}
    </div>
    <div className="rounded-lg border p-3 text-sm text-muted-foreground">
      <strong className="text-foreground">Trạng thái Agent:</strong> Chưa xác nhận đã kích hoạt trên production.
      Luồng phân tích dự kiến chạy mỗi 30 phút sau khi workflow được merge vào nhánh main và cấu hình OpenAI.
      Issue đóng không có nghĩa đã kiểm thử sửa thành công.
    </div>
    {query.isLoading && <p className="text-sm text-muted-foreground">Đang tải báo cáo…</p>}
    {query.isError && <p role="alert" className="text-sm text-destructive">{query.error instanceof Error ? query.error.message : "Không thể tải dữ liệu"}</p>}
    {query.isSuccess && issues.length === 0 && <p className="rounded-lg border p-4 text-sm text-muted-foreground">Chưa có Issue mang nhãn base-bug. Không thể suy ra Base không có lỗi.</p>}
    <div className="space-y-2">
      {issues.map(issue => <a key={issue.number} href={issue.html_url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border p-3 hover:bg-muted/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <span className="text-xs text-muted-foreground">ERR-#{issue.number} · {new Date(issue.created_at).toLocaleString("vi-VN")}</span>
          <div className="flex gap-1">
            <Badge variant={issue.state === "open" ? "destructive" : "secondary"}>{issue.state === "open" ? "Chưa đóng" : "Đã đóng"}</Badge>
            <Badge variant="outline">{level(issue)}</Badge>
          </div>
        </div>
        <p className="mt-2 text-sm font-medium break-words">{issue.title} <ExternalLink className="inline h-3 w-3" /></p>
      </a>)}
    </div>
    <p className="text-xs text-muted-foreground">Chỉ đọc dữ liệu Issue công khai trên GitHub. Không gửi nội dung nội bộ hoặc dữ liệu người dùng lên GitHub Issues.</p>
  </section>;
}
