import { useBranding, BrandMark } from "@/lib/branding";
import { isKpiV2Enabled } from "@/lib/kpi/service";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LogOut, User as UserIcon, PanelLeftClose, PanelLeftOpen, ClipboardCheck,
} from "lucide-react";
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useQuery } from '@tanstack/react-query';
import {supabase} from '@/integrations/supabase/client';
import { approvalsQuery } from '@/lib/biz/organizationQueries';
import { approvalCenterQuery, badgeText } from '@/lib/approvals/api';
import { centerPlanAccessQuery } from '@/lib/centerPlans/queries';
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AppNavigation } from "@/components/AppNavigation";
import { visibleNavigation } from "@/lib/navigation";
import { MobileLauncher } from '@/components/MobileLauncher';
import { MobileAppChrome } from '@/components/MobileAppChrome';
import { ChatShortcut } from '@/components/chat/ChatShortcut';
// Chat history and thread UI are loaded only when the user opens Chat.
const ChatPanel = lazy(() => import('@/components/chat/ChatPanel').then(mod => ({ default: mod.ChatPanel })));
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import { NotificationBell } from "@/components/ZaloUi";
const ZaloInteractionReminder = lazy(() => import('@/components/ZaloInteractionReminder').then(m => ({ default: m.ZaloInteractionReminder })));
const ChipiAssistant = lazy(() => import('@/components/ChipiAssistant').then(m => ({ default: m.ChipiAssistant })));
const RewardPopup = lazy(() => import('@/components/sao/RewardPopup').then(m => ({ default: m.RewardPopup })));
import { useAuth, useCurrentUser } from "@/lib/auth";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const search = useRouterState({ select: r => r.location.search as { area?: string; view?: string } });
  const mobile = useIsMobile();
  const [viewportReady, setViewportReady] = useState(false);
  useEffect(() => { setViewportReady(true); }, []);
  const launcher = mobile && path === '/' && search.view !== 'dashboard';
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const navigate = useNavigate();
  const { user, role, can, isSuperAdmin } = useCurrentUser();
  // These widgets do not gate navigation or business actions. Let the primary
  // workspace render before requesting their code and background APIs.
  const [backgroundReadyFor, setBackgroundReadyFor] = useState<string | null>(null);
  useEffect(() => {
    if (!user?.id) return;
    let timer: number | undefined;
    const schedule = () => {
      if (document.visibilityState !== 'visible') return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.visibilityState === 'visible') setBackgroundReadyFor(user.id);
      }, 1_200);
    };
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [user?.id]);
  const backgroundReady = !!user && backgroundReadyFor === user.id;
  const approvalAccessByPermission = isSuperAdmin || [
    'leave.approve','leave.cancel_handle','biz.approval_view',
    'biz.goal_approve','biz.report_approve',
    'fr.advance.approve','fr.payment.approve','fr.salary.approve',
    'att.witness','ot.reschedule_reply','task.approve_completion',
  ].some(can);
  const approvals = useQuery({ ...approvalsQuery(user?.id ?? ''), enabled: !!user?.id, staleTime: 60_000, refetchInterval: 120_000, retry: 1, refetchOnWindowFocus: false });
  // Loading all cross-module approvals is too expensive to gate navigation.
  // Confirmed approvers can enter immediately; the actual lists still enforce RLS/RPC authorization.
  const approvalCenter = useQuery({ ...approvalCenterQuery(user?.id ?? ''), enabled: !!user?.id && !approvalAccessByPermission, staleTime: 60_000, refetchInterval: 120_000, retry: 1, refetchOnWindowFocus: false });
  const approvalsEligible = approvalAccessByPermission || !!approvalCenter.data?.eligible;
  const approvalBadge = badgeText(approvalCenter.data?.todo.length ?? 0);
  const bizAccess = useAuth(s => s.bizAccess);
  const baseAccess = useAuth(s => s.baseAccess);
  useEffect(() => {
    if (!user?.id) return;
    // Business permissions are a separate server snapshot. Refresh both snapshots
    // on focus/visibility so newly appointed sales staff see their menu without relogging.
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      const state = useAuth.getState();
      void state.refreshBaseAccess();
      void state.refreshBizAccess();
    };
    // Both methods are coalesced and throttled (minimum gap 60s), not per-action RPCs.
    const timer = setInterval(refresh, 120000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener('focus', refresh);
    const upcoming = [baseAccess?.next_transition_at, bizAccess?.next_change]
      .filter((at): at is string => !!at)
      .map(at => new Date(at).getTime())
      .filter(Number.isFinite);
    const boundary = upcoming.length ? Math.max(0, Math.min(...upcoming) - Date.now() + 100) : null;
    const transition = boundary !== null && boundary < 2147483647
      ? setTimeout(() => {
          const state = useAuth.getState();
          void state.refreshBaseAccess(true);
          void state.refreshBizAccess(true);
        }, boundary)
      : null;
    return () => { clearInterval(timer); if (transition !== null) clearTimeout(transition); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [user?.id, baseAccess?.next_transition_at, bizAccess?.next_change]);
  const launcherAccessReady = !!user && (isSuperAdmin || (bizAccess?.user_id === user.id && baseAccess?.user_id === user.id)) && approvals.isSuccess && !!approvals.data;
  const logout = useAuth((s) => s.logout);
  const brand = useBranding();
  const pendingCount = useAuth((s) => s.users.filter((u) => u.status === "Chờ duyệt").length);
  const isKpiAdmin = isSuperAdmin || user?.roleId === "role-admin";
  const isKpiManager = isKpiAdmin || ["kpi.view_all", "kpi.goal_create", "kpi.kr_assign", "kpi.kr_adjust", "kpi.period_manage"].some((k) => can(k));
  const canApprove = isSuperAdmin || can("settings.account_approve");
  const designTeamQuery=useQuery({queryKey:['design-team-access',user?.id],enabled:!!user?.id,
    queryFn:async()=>{const {data,error}=await (supabase as any).rpc('design_team_access');if(error)throw error;return !!data;},staleTime:60000,retry:1});

  // A single lightweight role-scoped RPC decides which center Plan menu to show.
  // General 3K permissions alone must never reveal another center's plan list.
  const centerPlanAccess = useQuery({
    ...centerPlanAccessQuery(user?.id ?? ''),
    enabled: !!user?.id && (isSuperAdmin || can('biz.plan_submit') || can('k3hub.biz') || can('showroom.view')),
    refetchInterval: 120_000,
    retry: 0,
  });

  // Marketing 3K shortcut follows the effective server policy and appointment,
  // rather than displaying a permanently enabled menu after a policy change.
  const marketingK3Access = useQuery({
    queryKey: ['k3hub-marketing-menu', user?.id],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc('k3hub_marketing_menu_read');
      if (!error) return data === true;
      // Until the new read-only migration is applied, preserve visibility for
      // managers whose existing 3K access response already includes Marketing.
      if (error.code === 'PGRST202' || error.code === '42883') {
        const fallback = await (supabase as any).rpc('k3hub_access_read');
        if (fallback.error) throw fallback.error;
        return (fallback.data?.units ?? []).some((unit: { block_id: string }) =>
          unit.block_id === 'b5e00000-0000-4000-8000-000000000001');
      }
      throw error;
    },
    enabled: !!user?.id && (isSuperAdmin || can('k3.use') || can('k3hub.center')),
    staleTime: 120_000,
    refetchOnWindowFocus: true,
    retry: 1,
  });

  const visibleGroups = visibleNavigation({ can, isSuperAdmin, marketingK3Eligible: marketingK3Access.data === true,
    centerPlanAreas: centerPlanAccess.data ?? undefined, designTeam:isSuperAdmin || !!designTeamQuery.data, isKpiAdmin, isKpiManager,
    kpiEnabled: isKpiV2Enabled(), hasAssignedApprovals: !!approvals.data?.has_assigned,
    canApprove, pendingCount, approvalsEligible });

  const onLogout = () => { logout(); navigate({ to: "/login" }); };

  const UserMenu = user && (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md hover:bg-sidebar-accent text-sm">
        <div className="h-7 w-7 rounded-full bg-sidebar-primary text-sidebar-primary-foreground flex items-center justify-center text-xs font-semibold">
          {user.fullName.slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <div className="truncate text-sm font-medium">{user.fullName}</div>
          <div className="truncate text-[11px] text-sidebar-foreground/60">{role?.name || "—"}</div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="text-xs font-normal text-muted-foreground">Đăng nhập với</div>
          <div>{user.username}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate({ to: "/profile" })}>
          <UserIcon className="h-4 w-4 mr-2" />Hồ sơ cá nhân
        </DropdownMenuItem>
        {can("settings.view") && (
          <DropdownMenuItem onClick={() => navigate({ to: "/settings" })}>
            <UserIcon className="h-4 w-4 mr-2" />Tài khoản & Cài đặt
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4 mr-2" />Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const Sidebar = (mini: boolean) => (
    <aside className={cn("flex h-full flex-col bg-sidebar text-sidebar-foreground", mini ? "w-16" : "w-72")}>
      <div className={cn("flex items-center gap-2 py-5 border-b border-sidebar-border", mini ? "px-3" : "px-5")}>
        <BrandMark b={brand} className="h-9 w-9 shrink-0 rounded-lg" />
        <div className={cn("min-w-0", mini && "hidden")}>
          <div className="text-sm font-semibold tracking-tight truncate">{brand.app_name}</div>
          <div className="text-xs text-sidebar-foreground/60 truncate">{brand.description}</div>
        </div>
      </div>
      <AppNavigation groups={visibleGroups} path={path} userId={user?.id} collapsed={mini} onNavigate={() => setOpen(false)} />
      <div className="px-2 py-2 border-t border-sidebar-border flex items-center gap-1">
        {!mini && <><div className="flex-1 min-w-0">{UserMenu}</div>{approvalsEligible && (
          <Button variant="ghost" size="icon" className="hidden md:inline-flex relative shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" asChild>
            <Link to="/approvals" aria-label={`Phê duyệt${approvalBadge ? ` (${approvalBadge} chờ)` : ''}`} title="Trung tâm Phê duyệt">
              <ClipboardCheck className="h-5 w-5" />
              {approvalBadge && <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-0.5 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold flex items-center justify-center">{approvalBadge}</span>}
            </Link>
          </Button>
        )}<ChatShortcut onClick={() => setChatOpen(true)}/><div className="hidden md:block"><NotificationBell /></div></>}
        <Button variant="ghost" size="icon" className="hidden md:inline-flex shrink-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" onClick={() => setCollapsed(v => !v)} title={mini ? 'Mở rộng menu' : 'Thu gọn menu'} aria-label={mini ? 'Mở rộng menu' : 'Thu gọn menu'}>{mini ? <PanelLeftOpen /> : <PanelLeftClose />}</Button>
      </div>
    </aside>
  );

  return (
    <div className="base-app-shell flex min-h-screen w-full bg-background">
      <div className="hidden md:block sticky top-0 h-screen">{Sidebar(collapsed)}</div>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-foreground/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 h-full">{Sidebar(false)}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <MobileAppChrome groups={visibleGroups} userId={user?.id} name={user?.fullName} brandName={brand.app_name} logo={<BrandMark b={brand} className="h-9 w-9 shrink-0 rounded-lg" />} notifications={<NotificationBell />} approvals={approvalsEligible ? { count: approvalCenter.data?.todo.length ?? 0 } : undefined} onMenu={() => setOpen(true)} />
        <main className="base-app-content min-w-0 flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8 max-w-[1600px] w-full mx-auto">
          {backgroundReady && user && <Suspense fallback={null}><ZaloInteractionReminder key={user.id} userId={user.id} /></Suspense>}
          {path === '/' && !viewportReady ? <div className="h-48 animate-pulse rounded-lg bg-muted" aria-label="Đang tải trang chủ" /> : launcher && user ? <MobileLauncher groups={visibleGroups} userId={user.id} name={user.fullName} area={search.area} accessReady={launcherAccessReady} /> : children}
        </main>
        {user && <AccessSyncNotice />}
        {backgroundReady && user && <Suspense fallback={null}><ChipiAssistant key={user.id} userId={user.id} /></Suspense>}
        {backgroundReady && user && <Suspense fallback={null}><RewardPopup key={`sao-${user.id}`} userId={user.id} /></Suspense>}
        <Sheet open={chatOpen} onOpenChange={setChatOpen}>
          <SheetContent side="right" className="flex h-full w-[min(94vw,480px)] flex-col gap-3 overflow-y-auto p-3 sm:max-w-[480px]">
            <SheetHeader className="pr-10 text-left">
              <SheetTitle>Sứ Việt Chat</SheetTitle>
              <SheetDescription>Nhắn tin nhanh mà không rời công việc đang mở.</SheetDescription>
            </SheetHeader>
            {chatOpen && user && <Suspense fallback={<p className="text-sm text-muted-foreground">Đang mở trò chuyện…</p>}><ChatPanel compact /></Suspense>}
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

export function PageHeader({
  title, description, actions,
}: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

/** Báo nhỏ khi chưa đồng bộ được quyền; không che trang, có nút thử lại. */
function AccessSyncNotice() {
  const failed = useAuth((s) => s.accessSyncFailed);
  const baseFailed = useAuth((s) => s.baseAccessFailed);
  const bizFailed = useAuth((s) => s.bizAccessFailed);
  const uid = useAuth((s) => s.currentUserId);
  const [busy, setBusy] = useState(false);
  // A transient connection failure on mobile should self-heal once without
  // asking staff to press Retry; never retry a healthy permission source.
  useEffect(() => {
    if (!failed || !uid) return;
    const timer = window.setTimeout(() => {
      const state = useAuth.getState();
      if (state.currentUserId !== uid) return;
      const reads: Promise<void>[] = [];
      if (state.baseAccessFailed) reads.push(state.refreshBaseAccess(true));
      if (state.bizAccessFailed) reads.push(state.refreshBizAccess(true));
      void Promise.allSettled(reads);
    }, 12_000);
    return () => window.clearTimeout(timer);
  }, [failed, baseFailed, bizFailed, uid]);
  if (!failed) return null;
  const explanation = baseFailed && bizFailed ? 'Chưa đồng bộ được quyền hệ thống và kinh doanh'
    : baseFailed ? 'Chưa đồng bộ được quyền hệ thống'
    : 'Chưa đồng bộ được quyền kinh doanh';
  return (
    <div role="status" className="access-sync-notice fixed bottom-4 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground shadow-md">
      <span>{explanation}</span>
      <button type="button" disabled={busy} className="font-medium text-primary underline-offset-2 hover:underline disabled:opacity-50"
        onClick={async () => {
          setBusy(true);
          try {
            const state = useAuth.getState();
            const reads: Promise<void>[] = [];
            if (state.baseAccessFailed) reads.push(state.refreshBaseAccess(true));
            if (state.bizAccessFailed) reads.push(state.refreshBizAccess(true));
            await Promise.allSettled(reads);
          } finally { setBusy(false); }
        }}>
        {busy ? 'Đang đồng bộ…' : 'Thử lại'}
      </button>
    </div>
  );
}

