import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { navigationGroups, visibleNavigation, activeNavigationPath, type NavigationAccess } from './navigation';
import { allowedPins, searchLauncher } from './launcher';
import { mobilePage } from './mobileShell';

const access = (permissions: string[] = [], extra: Partial<NavigationAccess> = {}): NavigationAccess => ({ can: p => permissions.includes(p), isSuperAdmin: false, hasAssignedApprovals: false, canApprove: false, pendingCount: 0, ...extra });
const paths = (a: NavigationAccess) => visibleNavigation(a).flatMap(g => g.items).filter(i => !i.comingSoon).map(i => i.to);
describe('Presentation-only navigation', () => {
  it('keeps Distribution separate with authorized pins, search and deep links', () => {
    const groups = visibleNavigation(access(['k3hub.biz']));
    expect(groups.find(g => g.label === 'Phân Phối')?.items.map(i => i.to)).toEqual(['/distribution/3k']);
    expect(groups.find(g => g.label === 'Kinh doanh')?.items.some(i => i.to.startsWith('/distribution'))).toBe(false);
    expect(allowedPins(['/distribution/3k'], groups)).toEqual(['/distribution/3k']);
    expect(allowedPins(['/distribution/3k'], visibleNavigation(access()))).toEqual([]);
    expect(searchLauncher(groups, 'Phân Phối').map(i => i.to)).toContain('/distribution/3k');
    expect(mobilePage(groups, '/distribution/3k').area).toBe('Phân Phối');
    expect(activeNavigationPath(groups, '/distribution/3k')).toBe('/distribution/3k');
    expect(paths(access(['k3hub.ops']))).not.toContain('/distribution/3k');
  });
  it('has no legacy Marketing KPI routes or navigation', () => {
    expect(navigationGroups.flatMap(g=>g.items).some(i =>
      ['/settings/kpi-v2','/reports-v2','/goals-v2','/overview-v2'].includes(i.to))).toBe(false);
    expect(paths(access(['kpi.view_own','kpi.report'], { isSuperAdmin: true })))
      .not.toContain('/reports-v2');
  });
  it('only Design staff have the overview, ordinary staff see three work areas',()=>{
    const ordinary=paths(access(['order.view']));
    expect(ordinary).toContain('/design/photo');
    expect(ordinary).toContain('/design/marketing');
    expect(ordinary).toContain('/design/mockups');
    expect(ordinary).not.toContain('/orders');
    expect(ordinary).not.toContain('/design/reports');
    expect(paths(access(['order.view'],{designTeam:true}))).toContain('/orders');
  });
  it('does not expose legacy KPI even with historical rights', () => {
    const groups = visibleNavigation(access(['kpi.view_own','kpi.report','k3.use','biz.goal_submit']));
    expect(allowedPins(['/settings/kpi-v2','/reports-v2'], groups)).toEqual([]);
    expect(searchLauncher(groups, 'Marketing KPI').map(i => i.to)).toEqual([]);
    expect(groups.find(g=>g.label==='Kinh doanh')?.items.map(i=>i.to)).toEqual(['/biz/goals','/biz/products']);
  });
  it('has one procurement supplier master, visible to eligible commercial roles only', () => {
    const entries=navigationGroups.flatMap(g=>g.items).filter(i=>i.to==='/procurement/suppliers');
    expect(entries).toHaveLength(1);
    expect(navigationGroups.find(g=>g.label==='Mua Hàng & Giao Vận')?.items
      .some(i=>i.to==='/procurement/suppliers')).toBe(true);
    expect(navigationGroups.find(g=>g.label==='Showroom')?.items
      .some(i=>i.to.includes('suppliers'))).toBe(false);
    expect(paths(access(['supplier.master.view']))).toContain('/procurement/suppliers');
    expect(paths(access())).not.toContain('/procurement/suppliers');
    expect(paths(access(['showroom.view']))).not.toContain('/procurement/suppliers');
    expect(activeNavigationPath(navigationGroups,'/procurement/suppliers'))
      .toBe('/procurement/suppliers');
  });
  it('keeps executive central 3K analytic-only, personal work in area modules', () => {
    expect(paths(access(['k3hub.use']))).not.toContain('/biz/3k');
    expect(paths(access(['k3hub.center']))).toContain('/k3-center');
    expect(paths(access(['k3hub.biz']))).toContain('/biz/3k-area');
    expect(paths(access(['showroom.k3.use']))).toContain('/showroom/3k');
  });
  it('exposes Kiot AI in Showroom to assigned staff, not unrelated areas', () => {
    expect(paths(access(['showroom.view']))).toContain('/showroom/kiot-ai');
    expect(paths(access(['showroom.view_unit']))).toContain('/showroom/kiot-ai');
    expect(paths(access(['showroom.view_all']))).toContain('/showroom/kiot-ai');
    expect(paths(access([], { isSuperAdmin: true }))).toContain('/showroom/kiot-ai');
    expect(paths(access(['k3hub.biz']))).not.toContain('/showroom/kiot-ai');
    expect(paths(access())).not.toContain('/showroom/kiot-ai');
    const groups = visibleNavigation(access(['showroom.view']));
    expect(groups.find(g => g.label === 'Showroom')?.items.map(i => i.to)).toContain('/showroom/kiot-ai');
    expect(searchLauncher(groups, 'Kiot AI').map(i => i.to)).toContain('/showroom/kiot-ai');
    expect(activeNavigationPath(groups, '/showroom/kiot-ai')).toBe('/showroom/kiot-ai');
    expect(mobilePage(groups, '/showroom/kiot-ai').area).toBe('Showroom');
  });
  it('keeps all navigation areas in the mandated order', () => {
    expect(navigationGroups.map(g => g.label)).toEqual(['Điều hành','Trung tâm hội thoại','Kinh doanh','Phân Phối','Showroom','Marketing','Thiết Kế','Mua Hàng & Giao Vận','Kế Toán & Tài Chính','Hành Chính & Nhân Sự','Sao Sứ Việt','Hệ thống']);
  });
  it.each([
    ['ot.view_own','Mua Hàng & Giao Vận','/order-tracking'],
    ['order.view','Thiết Kế','/design/photo'],
    ['leave.create','Hành Chính & Nhân Sự','/leave'],
    ['finance.incoming.view','Kế Toán & Tài Chính','/finance/incoming'],
    
  ])('shows parent using only child permission %s', (permission, group, path) => {
    expect(visibleNavigation(access([permission])).find(g => g.label === group)?.items.map(i => i.to)).toContain(path);
    expect(paths(access())).not.toContain(path);
  });
  it('preserves every declared item permission as an independent visibility path', () => {
    for (const item of navigationGroups.flatMap(g => g.items).filter(i => !i.comingSoon)) {
      for (const permission of [...(item.anyPerm ?? []), ...(item.perm ? [item.perm] : [])]) {
        expect(paths(access([permission], ['/orders','/design/reports'].includes(item.to)?{designTeam:true}:{})), permission).toContain(item.to);
      }
    }
  });
  it('never restores removed KPI pages for admins or KPI flags', () => {
    expect(paths(access([], {isSuperAdmin:true}))).not.toContain('/settings/kpi-v2');
    expect(paths(access(['kpi.report'], {}))).not.toContain('/reports-v2');
    expect(paths(access(['kpi.view_all'], {isSuperAdmin:true}))).not.toContain('/overview-v2');
  });
  it('preserves super admin business bypass without inventing grants', () => {
    expect(paths(access(['k3hub.use'], { isSuperAdmin: true }))).not.toContain('/biz/3k');
    expect(paths(access([], { isSuperAdmin: true }))).not.toContain('/orders');
  });
  it('shows plans only in the authenticated center while admin can open every center', () => {
    expect(paths(access(['k3hub.biz']))).not.toContain('/distribution/plans');
    expect(paths(access(['showroom.view']))).not.toContain('/showroom/plans');
    expect(paths(access([], { centerPlanAreas: { distribution: true } }))).toContain('/distribution/plans');
    expect(paths(access([], { centerPlanAreas: { distribution: true } }))).not.toContain('/showroom/plans');
    expect(paths(access([], { centerPlanAreas: { showroom: true } }))).toContain('/showroom/plans');
    expect(paths(access([], { centerPlanAreas: { marketing: true } }))).toContain('/marketing/plans');
    expect(paths(access([], { centerPlanAreas: { showroom: true } }))).not.toContain('/marketing/plans');
    const admin = paths(access([], { isSuperAdmin: true }));
    expect(admin).toContain('/biz/plans');
    expect(admin).toContain('/distribution/plans');
    expect(admin).toContain('/showroom/plans');
  });
  it('has no duplicate live destinations and all old destinations resolve to existing routes', () => {
    const destinations = navigationGroups.flatMap(g => g.items).filter(i => !i.comingSoon).map(i => i.to);
    expect(new Set(destinations).size).toBe(destinations.length);
    expect(destinations.length).toBeGreaterThanOrEqual(46);
    const routeSources = readdirSync('src/routes').filter(file => file.endsWith('.tsx')).map(file => readFileSync(`src/routes/${file}`, 'utf8'));
    const declaredPaths = routeSources.flatMap(source => [...source.matchAll(/createFileRoute\(["']([^"']+)["']\)/g)].map(match => match[1].replace(/_\//g, '/').replace(/\/$/, '') || '/'));
    for (const path of destinations) {
      expect(declaredPaths, path).toContain(path);
    }
  });
  it('CRM is permission scoped, searchable and pinnable only within Kinh doanh', () => {
    const groups = visibleNavigation(access(['biz.crm_use']));
    expect(groups.find(g => g.label === 'Kinh doanh')?.items.map(i => i.to)).toEqual(['/biz/crm', '/biz/products']);
    expect(paths(access())).not.toContain('/biz/crm');
    expect(allowedPins(['/biz/crm'], groups)).toEqual(['/biz/crm']);
    expect(searchLauncher(groups, 'CRM').map(i => i.to)).toContain('/biz/crm');
  });
  it('Organization chart is visible to every signed-in staff; administration stays inside the page', () => {
    expect(paths(access([], { isSuperAdmin: true }))).toContain('/organization');
    expect(paths(access([]))).toContain('/organization');
    expect(paths(access(['biz.org_manage', 'settings.role']))).toContain('/organization');
  });
  it('future items cannot navigate or reveal a forbidden parent', () => {
    expect(navigationGroups.flatMap(g => g.items).filter(i => i.comingSoon)).toHaveLength(3);
    // Kho Sản Phẩm đã có route placeholder an toàn; các mục tương lai khác chưa có đường dẫn.
    expect(navigationGroups.flatMap(g => g.items).filter(i => i.comingSoon && i.to !== '/biz/products').every(i => i.to === '')).toBe(true);
    // Nhóm Kế Toán & Tài Chính có các mục không gắn quyền menu (trang tự kiểm tra quyền bên trong).
    expect(paths(access())).not.toContain('/showroom');
    expect(visibleNavigation(access()).some(g => g.label === 'Showroom')).toBe(false);
    expect(paths(access(['showroom.view']))).toContain('/showroom');
    expect(visibleNavigation(access(['showroom.view'])).find(g => g.label === 'Showroom')?.comingSoon).toBeFalsy();
    expect(paths(access(['showroom.k3.use']))).toContain('/showroom/3k');
    expect(paths(access(['showroom.view']))).not.toContain('/showroom/3k');
    expect(activeNavigationPath(navigationGroups, '/showroom/3k')).toBe('/showroom/3k');
  });
  it('keeps central 3K and area-specific 3K scoped to actual role keys', () => {
    expect(paths(access(['k3hub.center']))).toContain('/k3-center');
    expect(paths(access(['k3hub.biz']))).toContain('/biz/3k-area');
    expect(paths(access(['k3hub.ops']))).toContain('/operations/3k');
    expect(paths(access(['k3hub.ops_accounting']))).toContain('/operations/3k-accounting');
    expect(paths(access(['k3hub.ops_hr']))).toContain('/operations/3k-hr');
    expect(paths(access(['showroom.k3.use']))).toContain('/showroom/3k');
    expect(paths(access())).not.toContain('/k3-center');
    expect(paths(access(['k3hub.biz']))).not.toContain('/k3-center');
    expect(paths(access(['k3hub.ops']))).not.toContain('/showroom/3k');
    expect(navigationGroups.find(g => g.label === 'Marketing')?.items.filter(it => it.to === '/marketing/3k')).toHaveLength(1);
    expect(paths(access(['k3.use']))).not.toContain('/marketing/3k');
    expect(paths(access(['k3.use'], { marketingK3Eligible: true }))).toContain('/marketing/3k');
    expect(paths(access([], { marketingK3Eligible: true }))).toContain('/marketing/3k');
    expect(activeNavigationPath(navigationGroups, '/marketing/3k')).toBe('/marketing/3k');
    expect(mobilePage(navigationGroups, '/marketing/3k').area).toBe('Marketing');
  });
  it('keeps the Marketing 3K shortcut policy-gated, searchable and pinnable', () => {
    const off = visibleNavigation(access(['k3.use']));
    const on = visibleNavigation(access(['k3.use'], { marketingK3Eligible: true }));
    expect(allowedPins(['/marketing/3k'], off)).toEqual([]);
    expect(allowedPins(['/marketing/3k'], on)).toEqual(['/marketing/3k']);
    expect(searchLauncher(on, '3K Marketing').map(i => i.to)).toContain('/marketing/3k');
    expect(paths(access(['k3.use'], { marketingK3Eligible: false }))).not.toContain('/marketing/3k');
  });
  it('shows Mục tiêu KG (OKR) only with an OKR right, searchable and pinnable', () => {
    expect(navigationGroups.find(g => g.label === 'Marketing')?.items.filter(it => it.to === '/okr')).toHaveLength(1);
    expect(paths(access(['k3.use']))).not.toContain('/okr');
    for (const perm of ['okr.use', 'okr.view_team', 'okr.confirm']) expect(paths(access([perm]))).toContain('/okr');
    const on = visibleNavigation(access(['okr.use']));
    expect(allowedPins(['/okr'], on)).toEqual(['/okr']);
    expect(searchLauncher(on, 'Mục tiêu KG').map(i => i.to)).toContain('/okr');
    expect(mobilePage(navigationGroups, '/okr').area).toBe('Marketing');
  });
  it('shows the Approval Center entry only when the user has approval capability', () => {
    expect(paths(access())).not.toContain('/approvals');
    const groups = visibleNavigation(access([], { approvalsEligible: true }));
    expect(groups.find(g => g.label === 'Điều hành')?.items.map(i => i.to)).toContain('/approvals');
  });
  it('keeps the executive approval center visible even when its heavy summary is unavailable', () => {
    expect(paths(access(['leave.approve']))).toContain('/approvals');
    expect(paths(access(['biz.approval_view']))).toContain('/approvals');
    expect(paths(access(['fr.advance.approve']))).toContain('/approvals');
    expect(paths(access(['report.view','biz.view_all']))).not.toContain('/approvals');
  });
  it('highlights only the most specific route for existing deep links', () => {
    expect(activeNavigationPath(navigationGroups, '/signals/report')).toBe('/signals/report');
    expect(activeNavigationPath(navigationGroups, '/orders/order-123')).toBe('/orders');
    expect(activeNavigationPath(navigationGroups, '/biz/3k-area')).toBe('/biz/3k-area');
  });
});