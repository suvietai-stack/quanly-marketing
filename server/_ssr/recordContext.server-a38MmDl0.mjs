import { F as FR_STATUS_LABEL } from "./logic-DI94FmGj.mjs";
import { s as statusLabel } from "./catalog-BGi2Ua05.mjs";
const RECORD_LABELS = { design: "Job Thiết kế", signal: "Tín hiệu", finance: "Đề nghị tài chính" };
function validRecordContext(value) {
  if (!value || typeof value !== "object") return false;
  const v = value;
  return ["design", "signal", "finance"].includes(v.kind) && typeof v.id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(v.id);
}
const DESIGN_FLOWS = [
  { key: "photo", label: "Chụp ảnh", path: "/design/photo" },
  { key: "marketing_design", label: "Ấn phẩm Marketing", path: "/design/marketing" },
  { key: "order_mockup", label: "Ma-két đơn hàng", path: "/design/mockups" }
];
const designLabel = (flow) => DESIGN_FLOWS.find((f) => f.key === flow)?.label || "Chưa phân loại luồng";
function designCan(can, flow, action) {
  const restricted = DESIGN_FLOWS.some((f) => can(`order.${f.key}.${action}`));
  return restricted ? !!flow && can(`order.${flow}.${action}`) : can(`order.${action}`);
}
const designAny = (can, action) => can(`order.${action}`) || DESIGN_FLOWS.some((f) => can(`order.${f.key}.${action}`));
function selectedDesignAssigneeId(entries, storedId, storedName) {
  if (storedId) return storedId;
  if (!storedName) return "_";
  const matches = entries.filter((person) => person.name === storedName);
  return matches.length === 1 ? matches[0].user_id : "_";
}
const time = (value) => value && Number.isFinite(Date.parse(value)) ? Date.parse(value) : void 0;
function eventTime(o, status, field) {
  const explicit = field ? time(o[field]) : void 0;
  const events = (o.history || []).filter((h) => h.toStatus === status).map((h) => time(h.at)).filter((x) => x !== void 0);
  return explicit ?? (events.length ? Math.max(...events) : void 0);
}
const createdTime = (o) => time(o.recordCreatedAt) ?? time(o.history?.[0]?.at);
const completionTime = (o) => eventTime(o, "Hoàn thành", "completedAt");
const deadlineTime = (o) => o.deadline ? time(`${o.deadline}T23:59:59.999+07:00`) : void 0;
function statusAt(o, at) {
  const hs = (o.history || []).filter((h) => time(h.at) !== void 0 && (time(h.at) ?? Infinity) <= at && h.toStatus).sort((a, b) => (time(a.at) ?? 0) - (time(b.at) ?? 0));
  const last = hs.at(-1)?.toStatus;
  if (last) return last;
  if ((time(o.recordUpdatedAt) ?? Infinity) <= at) return o.status;
  return void 0;
}
const designOverdue = (o, at = Date.now()) => {
  const due = deadlineTime(o);
  const st = statusAt(o, at) ?? (at >= Date.now() - 1e3 ? o.status : void 0);
  return due !== void 0 && due < at && st !== void 0 && st !== "Hoàn thành" && st !== "Đã hủy";
};
function designRange(key, from = "", to = "", now = Date.now()) {
  const vn = new Date(now + 7 * 36e5);
  const y = vn.getUTCFullYear(), m = vn.getUTCMonth(), d = vn.getUTCDate();
  if (key === "all") return { from: -Infinity, to: now };
  if (key === "custom") return { from: time(`${from}T00:00:00+07:00`) ?? -Infinity, to: Math.min(time(`${to}T23:59:59.999+07:00`) ?? now, now) };
  const first = key === "year" ? Date.UTC(y, 0, 1) : key === "quarter" ? Date.UTC(y, Math.floor(m / 3) * 3, 1) : key === "month" ? Date.UTC(y, m, 1) : key === "week" ? Date.UTC(y, m, d - (vn.getUTCDay() + 6) % 7) : Date.UTC(y, m, d);
  return { from: first - 7 * 36e5, to: now };
}
function designStats(input, range) {
  const unique = [...new Map(input.map((o) => [o.id, o])).values()];
  const inRange = (n) => n !== void 0 && n >= range.from && n <= range.to;
  const existing = unique.filter((o) => {
    const n = createdTime(o);
    return n !== void 0 ? n <= range.to : range.from === -Infinity;
  });
  const created = unique.filter((o) => inRange(createdTime(o)));
  const completed = unique.filter((o) => inRange(completionTime(o)) && statusAt(o, range.to) === "Hoàn thành");
  const eligible = completed.filter((o) => deadlineTime(o) !== void 0);
  const onTime = eligible.filter((o) => (completionTime(o) ?? Infinity) <= (deadlineTime(o) ?? -Infinity));
  const durations = completed.map((o) => {
    const start = eventTime(o, "Đang thực hiện", "takenAt"), end = completionTime(o);
    return start !== void 0 && end !== void 0 && end >= start ? (end - start) / 1e3 : void 0;
  }).filter((n) => n !== void 0);
  const overdue = existing.filter((o) => designOverdue(o, range.to));
  return { existing, created, completed, eligible, onTime, overdue, onTimeRate: eligible.length ? onTime.length / eligible.length * 100 : void 0, averageSeconds: durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : void 0, durationCount: durations.length, missingCreated: unique.filter((o) => createdTime(o) === void 0).length };
}
function formatSeconds(n) {
  if (n === void 0) return "—";
  const s = Math.round(n);
  return `${Math.floor(s / 86400)} ngày ${String(Math.floor(s / 3600) % 24).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
const DESIGN_STAGES = [
  {
    key: "intake",
    label: "Nhận việc",
    statuses: ["Cần giao người", "Chờ nhận việc"]
  },
  { key: "doing", label: "Thiết kế", statuses: ["Đang thực hiện", "Cần sửa"] },
  { key: "review", label: "Chờ duyệt", statuses: ["Chờ duyệt"] },
  { key: "delivery", label: "Bàn giao", statuses: ["Đã duyệt", "Đã bàn giao"] },
  { key: "done", label: "Hoàn tất", statuses: ["Hoàn thành"] },
  { key: "cancelled", label: "Đã hủy", statuses: ["Đã hủy"] }
];
const designClosed = (o) => o.status === "Hoàn thành" || o.status === "Đã hủy";
function designStage(status) {
  return DESIGN_STAGES.find(
    (s) => s.statuses.includes(status)
  )?.key ?? "intake";
}
const named = (value, actor) => !!value && (value === actor.fullName || value === actor.username);
function designQueueMatches(o, queue, actor, now = Date.now()) {
  if (queue === "open") return !designClosed(o);
  if (queue === "assigned")
    return o.assigneeId ? o.assigneeId === actor.id : named(o.assignee, actor);
  if (queue === "mine")
    return !!actor.id && o.recordCreatedBy === actor.id || named(o.requester, actor);
  if (queue === "review")
    return o.status === "Chờ duyệt" && named(o.reviewer || o.requester, actor);
  if (queue === "overdue") return designOverdue(o, now);
  if (queue === "unassigned")
    return !o.assignee && !o.assigneeId && !designClosed(o);
  return true;
}
function sortDesignOrders(rows, sort, now = Date.now()) {
  const priority = (o) => o.priority === "Gấp" ? 0 : o.priority === "Cao" ? 1 : 2;
  return [...rows].sort((a, b) => {
    if (sort === "newest")
      return (createdTime(b) ?? 0) - (createdTime(a) ?? 0) || a.id.localeCompare(b.id);
    const closed = Number(designClosed(a)) - Number(designClosed(b));
    const overdue = Number(designOverdue(b, now)) - Number(designOverdue(a, now));
    const due = (deadlineTime(a) ?? Infinity) - (deadlineTime(b) ?? Infinity);
    return closed || (sort === "attention" ? overdue || priority(a) - priority(b) : 0) || (Number.isNaN(due) ? 0 : due) || a.id.localeCompare(b.id);
  });
}
function designNextStep(o) {
  const steps = {
    "Cần giao người": "Job chuyển từ quy trình cũ: cần chọn nhân viên Thiết kế để tiếp tục.",
    "Chờ nhận việc": "Người được giao xác nhận nhận việc để bắt đầu.",
    "Đang thực hiện": "Hoàn thiện bản nháp và gửi người duyệt.",
    "Chờ duyệt": "Người duyệt kiểm tra kết quả, duyệt hoặc yêu cầu sửa.",
    "Cần sửa": "Chỉnh theo phản hồi và gửi duyệt lại.",
    "Đã duyệt": "Người thực hiện bàn giao file đã được duyệt.",
    "Đã bàn giao": "Người yêu cầu hoặc người duyệt xác nhận hoàn thành.",
    "Hoàn thành": "Công việc đã hoàn tất. File và lịch sử được giữ tại đây.",
    "Đã hủy": "Công việc đã hủy. Xem lý do và lịch sử bên dưới."
  };
  return steps[o.status];
}
async function readRecordContext(db, context) {
  if (!validRecordContext(context)) throw new Error("Ngữ cảnh hồ sơ không hợp lệ.");
  let title = "", status = "", waiting = "", next = "", extra = "", href = "";
  const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
  const directory = await db.rpc("get_profiles_directory");
  const name = (id) => directory.data?.find((p) => p.id === id)?.full_name || "Chưa xác định";
  if (context.kind === "design") {
    const { data, error } = await db.from("orders").select("id,data").eq("id", context.id).maybeSingle();
    if (error || !data) throw new Error("Không đọc được hồ sơ này trong quyền hiện tại của bạn.");
    const o = data.data;
    title = o.title;
    status = o.status;
    href = `/orders?open=${encodeURIComponent(context.id)}`;
    waiting = o.status === "Cần giao người" ? "Người có quyền phân công hoặc nhận việc" : o.status === "Chờ duyệt" ? o.reviewer || o.requester || "Chưa xác định người duyệt" : o.assignee || "Chưa phân công";
    if (o.status === "Đã bàn giao") waiting = o.requester || "Người yêu cầu";
    next = designNextStep(o) || "Mở hồ sơ để xem thao tác được cấp quyền.";
    if (["Hoàn thành", "Đã hủy"].includes(o.status)) waiting = "Không còn bước xử lý đang chờ";
    extra = o.deadline ? `Hạn: ${o.deadline}` : "";
  } else if (context.kind === "signal") {
    if (!uuid.test(context.id)) throw new Error("Mã tín hiệu không hợp lệ.");
    const { data: o, error } = await db.from("opportunity_signals").select("customer_name,status,assigned_to,cancelled_at,next_contact_on").eq("id", context.id).maybeSingle();
    if (error || !o) throw new Error("Không đọc được hồ sơ này trong quyền hiện tại của bạn.");
    title = o.customer_name;
    status = o.cancelled_at ? "Đã hủy" : !o.assigned_to ? "Chưa phân công" : statusLabel(o.status);
    waiting = o.cancelled_at || ["won", "lost"].includes(o.status) ? "Không còn bước xử lý đang chờ" : o.assigned_to ? name(o.assigned_to) : "Người có quyền phân công Sale";
    next = o.cancelled_at ? "Tín hiệu đã hủy; xem lý do trong hồ sơ." : ["won", "lost"].includes(o.status) ? "Tín hiệu đã kết thúc. Xem kết quả và lịch sử trong hồ sơ." : o.assigned_to ? o.status === "waiting" ? "Sale được giao xác nhận nhận tín hiệu trước khi cập nhật chăm sóc." : "Sale phụ trách kiểm tra lịch hẹn, cập nhật diễn biến và kết quả tư vấn." : "Người được cấp quyền chọn Sale rồi xác nhận phân công.";
    extra = o.next_contact_on ? `Lịch liên hệ: ${o.next_contact_on}` : "";
    href = `/signals?open=${context.id}`;
  } else {
    if (!uuid.test(context.id)) throw new Error("Mã đề nghị không hợp lệ.");
    const { data: o, error } = await db.from("fr_requests").select("id,code,title,kind,status,amount,current_step,requester_id").eq("id", context.id).maybeSingle();
    if (error || !o) throw new Error("Không đọc được hồ sơ này trong quyền hiện tại của bạn.");
    title = `${o.code}: ${o.title}`;
    status = FR_STATUS_LABEL[o.status] || o.status;
    const path = o.kind === "payment" ? "payment" : o.kind === "advance" ? "advance" : "salary";
    href = `/finance/${path}?open=${context.id}`;
    extra = `Số tiền: ${Number(o.amount).toLocaleString("vi-VN")} đ`;
    waiting = name(o.requester_id);
    next = "Mở hồ sơ để xem thao tác được cấp quyền.";
    if (o.status === "pending") {
      const { data: step, error: stepError } = await db.from("fr_steps").select("approver_id,label").eq("request_id", context.id).eq("step_no", o.current_step).maybeSingle();
      waiting = stepError ? "Chưa tải được bước duyệt" : step?.approver_id ? name(step.approver_id) : step?.label || "Chưa xác định";
      next = "Người duyệt ở bước hiện tại xem chứng từ, rồi phê duyệt, yêu cầu bổ sung hoặc từ chối.";
    } else if (o.status === "draft" || o.status === "info_requested") next = "Người tạo kiểm tra, bổ sung hồ sơ rồi gửi duyệt.";
    else if (o.status === "needs_config") {
      waiting = "Quản trị quy trình";
      next = "Cần cấu hình người duyệt trước khi gửi lại.";
    } else if (o.status === "awaiting_payment" || o.status === "approved") {
      waiting = "Người có quyền chi tiền";
      next = "Người có quyền chi kiểm tra và xác nhận khoản chi thực tế.";
    } else if (["done", "cancelled", "rejected"].includes(o.status)) {
      waiting = "Không còn bước duyệt đang chờ";
      next = "Xem kết quả xử lý và lịch sử trong hồ sơ.";
    } else {
      waiting = "Chưa xác định bước tiếp theo";
      next = "Xem phần chi tiền/quyết toán/khấu trừ trong hồ sơ để biết việc còn lại.";
    }
  }
  return { title, href, text: `Hồ sơ: ${title}
Trạng thái: ${status}
Đang chờ/phụ trách: ${waiting}
${extra ? extra + "\n" : ""}Việc tiếp theo: ${next}
Đây là hướng dẫn theo trạng thái; quyền thao tác vẫn do hồ sơ gốc kiểm tra.` };
}
const recordContext_server = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  readRecordContext
}, Symbol.toStringTag, { value: "Module" }));
export {
  DESIGN_STAGES as D,
  RECORD_LABELS as R,
  designOverdue as a,
  designNextStep as b,
  designCan as c,
  designStage as d,
  designLabel as e,
  DESIGN_FLOWS as f,
  designRange as g,
  designStats as h,
  createdTime as i,
  completionTime as j,
  formatSeconds as k,
  designAny as l,
  designQueueMatches as m,
  sortDesignOrders as n,
  designClosed as o,
  selectedDesignAssigneeId as p,
  recordContext_server as q,
  readRecordContext as r,
  statusAt as s
};
