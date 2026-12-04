// Mobile smoke checks for Mục tiêu KG (cycles, KF deadlines) and daily 3K "Sắp đến hạn". Isolated fixtures, never live data.
// Run with the dev server on :8080 (npx vite dev --port 8080): node tests/okrMobile.browser.mjs
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = '/tmp/browser/okr-mobile';
const HTML = `<div id="root"></div>
<script type="module">import RefreshRuntime from "/@react-refresh";RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;</script>
<script type="module" src="/tests/okr.browser.tsx"></script>`;
const vnToday = new Date(Date.now() + 7 * 3600000);
const D = (n) => new Date(vnToday.getTime() + n * 86400000).toISOString().slice(0, 10);
const kr = (id, title, kind, target, current, due = null, unit = '', focus = false, obj = 'kg-1') => ({ id, objective_id: obj, title, kind, is_focus: focus,
  start_value: 0, target, unit, current, confidence: null, final_pct: null, sort: 1, steps: null, due_date: due });
const kg = (o) => ({ description: null, is_focus: false, sort: 1, status: 'open', lesson: null, closed_at: null, confirmed_at: null, review_note: null, ...o, month: `${o.start_date.slice(0, 7)}-01` });
const OBJECTIVES = [
  kg({ id: 'kg-1', user_id: 'fixture-user', title: 'Ra mắt dòng men lam mới', is_focus: true, start_date: D(-10), end_date: D(35), key_results: [
    kr('kf-1', 'Chụp bộ ảnh sản phẩm', 'done', 1, 0, D(2), '', true), kr('kf-2', 'Đăng bài giới thiệu', 'increase', 20, 6, D(20), 'bài'),
    kr('kf-3', '50 đơn đầu tiên', 'increase', 50, 4, D(35), 'đơn')] }),
  kg({ id: 'kg-2', user_id: 'fixture-user', title: 'Nộp hồ sơ thầu Vingroup', start_date: D(-30), end_date: D(-1), key_results: [
    kr('kf-4', 'Hoàn thiện hồ sơ', 'done', 1, 0, D(-2), '', false, 'kg-2')] }),
  kg({ id: 'kg-3', user_id: 'fixture-staff', title: 'Tăng lead fanpage', start_date: D(-20), end_date: D(8), status: 'closed', lesson: 'Chạy ads sớm hơn', key_results: [
    kr('kf-5', 'Lead mới', 'increase', 300, 240, null, 'lead', false, 'kg-3')] }),
];
const kfDay = (k, objective, pct) => ({ ...k, objective, objective_focus: true, objective_end: D(35), pct });
const DAY = { user_id: 'fixture-user', date: D(0), today: D(0), server_now: new Date().toISOString(), own: true, full_name: 'Lan',
  plan_due: `${D(1)}T01:30:00Z`, close_due: `${D(1)}T17:00:00Z`, obligated: true, focus_max: 3,
  config: { plan_by: '08:30', close_by: '24:00', work_days: [1, 2, 3, 4, 5, 6] }, first_planned_at: null, closed_at: null, note: null,
  items: [], carry: [], krs: [kfDay(OBJECTIVES[0].key_results[0], 'Ra mắt dòng men lam mới', 0), kfDay(OBJECTIVES[0].key_results[1], 'Ra mắt dòng men lam mới', 30)] };

async function supabase(route) {
  const url = route.request().url();
  let body = null;
  if (url.includes('/rest/v1/okr_objectives')) body = url.includes('user_id=eq') ? OBJECTIVES.filter((o) => o.user_id === 'fixture-user') : OBJECTIVES;
  else if (url.includes('/rest/v1/okr_reviews') || url.includes('/rest/v1/okr_checkins')) body = [];
  else if (url.includes('/rpc/k3d_day_read')) body = DAY;
  else if (url.includes('/rpc/k3d_is_marketing')) body = false;
  else if (url.includes('/rpc/k3d_month_stats')) body = { month: `${D(0).slice(0, 7)}-01`, last: D(0), people: [] };
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
}
const expectVisible = (loc) => loc.first().waitFor({ state: 'visible', timeout: 30000 });
async function noOverflow(page, label) {
  const v = await page.evaluate(() => ({ viewport: window.innerWidth, scroll: document.documentElement.scrollWidth }));
  if (v.scroll > v.viewport + 1) throw new Error(`${label}: horizontal overflow ${JSON.stringify(v)}`);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const [width, height] of [[360, 780], [390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route(/supabase\.co\//, supabase);
  await page.route('http://127.0.0.1:8080/**', (r) => r.request().resourceType() === 'document' ? r.fulfill({ contentType: 'text/html', body: HTML }) : r.continue());

  await page.goto('http://127.0.0.1:8080/');
  await expectVisible(page.getByText('Ra mắt dòng men lam mới'));
  await expectVisible(page.getByText('Sắp đến hạn'));
  await expectVisible(page.getByRole('button', { name: 'KG đã hết hạn — chốt KG' }));
  await noOverflow(page, `${width} kg`);
  await page.screenshot({ path: `${OUT}/kg-${width}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Thêm KG' }).click();
  const dialog = page.getByRole('dialog');
  await expectVisible(dialog.getByText('Thời gian KG'));
  await dialog.getByRole('button', { name: '6 tuần' }).click();
  await noOverflow(page, `${width} kg dialog`);
  await page.screenshot({ path: `${OUT}/kg-new-${width}.png` });
  await page.keyboard.press('Escape');

  await page.getByRole('tab', { name: 'KG của phòng' }).click();
  await expectVisible(page.getByText('1 chờ xác nhận'));
  await page.screenshot({ path: `${OUT}/kg-team-${width}.png`, fullPage: true });

  await page.goto('http://127.0.0.1:8080/?view=3k');
  await expectVisible(page.getByText('Sắp đến hạn · bấm để thêm vào hôm nay'));
  await page.screenshot({ path: `${OUT}/k3-${width}.png`, fullPage: true });
  await page.getByRole('button', { name: /Chụp bộ ảnh sản phẩm/ }).click();
  const title = await page.getByRole('dialog').locator('#k3d-title').inputValue();
  if (title !== 'Chụp bộ ảnh sản phẩm') throw new Error(`preset title: ${title}`);
  await noOverflow(page, `${width} 3k`);
  await page.screenshot({ path: `${OUT}/k3-add-${width}.png` });
  if (errors.length) throw new Error(errors.join('\n'));
  await page.close();
}
await browser.close();
console.log('ok', OUT);
