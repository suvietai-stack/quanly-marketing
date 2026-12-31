const TIMEFRAMES = [["week", "Tuần"], ["month", "Tháng"], ["quarter", "Quý"], ["year", "Năm"], ["custom", "Tùy chỉnh"]];
Object.fromEntries(TIMEFRAMES);
const p2 = (n) => String(n).padStart(2, "0");
const iso = (y, m, d) => {
  const x = new Date(Date.UTC(y, m - 1, d));
  return `${x.getUTCFullYear()}-${p2(x.getUTCMonth() + 1)}-${p2(x.getUTCDate())}`;
};
const parts = (s) => s.split("-").map(Number);
function vnToday(now = /* @__PURE__ */ new Date()) {
  const x = new Date(now.getTime() + 7 * 36e5);
  return `${x.getUTCFullYear()}-${p2(x.getUTCMonth() + 1)}-${p2(x.getUTCDate())}`;
}
function addDays(s, n) {
  const [y, m, d] = parts(s);
  return iso(y, m, d + n);
}
function rangeOf(t, anchor = vnToday()) {
  const [y, m, d] = parts(anchor);
  if (t === "week") {
    const dow = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
    const s = iso(y, m, d - dow);
    return [s, addDays(s, 6)];
  }
  if (t === "quarter") {
    const q = Math.floor((m - 1) / 3);
    return [iso(y, q * 3 + 1, 1), iso(y, q * 3 + 4, 0)];
  }
  if (t === "year") return [`${y}-01-01`, `${y}-12-31`];
  return [iso(y, m, 1), iso(y, m + 1, 0)];
}
function shiftRange(t, start, k) {
  const [y, m] = parts(start);
  if (t === "week") return rangeOf("week", addDays(start, 7 * k));
  if (t === "quarter") return rangeOf("quarter", iso(y, m + 3 * k, 1));
  if (t === "year") return rangeOf("year", `${y + k}-01-01`);
  return rangeOf("month", iso(y, m + k, 1));
}
export {
  addDays as a,
  rangeOf as r,
  shiftRange as s,
  vnToday as v
};
