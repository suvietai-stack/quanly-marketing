import { c as createServerRpc } from "./createServerRpc-DT7Q5G79.mjs";
import { c as createServerFn } from "./server-DsNlUH2c.mjs";
import { r as requireSupabaseAuth } from "./auth-middleware-xqtcq2S2.mjs";
import "../_libs/seroval.mjs";
import "../_libs/react.mjs";
import "node:async_hooks";
import "../_libs/h3-v2.mjs";
import "../_libs/rou3.mjs";
import "../_libs/srvx.mjs";
import "node:http";
import "node:stream";
import "node:stream/promises";
import "node:https";
import "node:http2";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/tanstack__react-router.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "async_hooks";
import "stream";
import "crypto";
import "../_libs/isbot.mjs";
import "../_libs/supabase__supabase-js.mjs";
import "../_libs/supabase__postgrest-js.mjs";
import "../_libs/supabase__realtime-js.mjs";
import "../_libs/supabase__phoenix.mjs";
import "../_libs/supabase__storage-js.mjs";
import "../_libs/iceberg-js.mjs";
import "../_libs/supabase__auth-js.mjs";
import "tslib";
import "../_libs/supabase__functions-js.mjs";
const getGuardianReports_createServerFn_handler = createServerRpc({
  id: "838cde26a38fb26e1959fd9303e3dea26fb5041877ad9ab5be94820b7ea314c3",
  name: "getGuardianReports",
  filename: "src/lib/guardian/guardian.functions.ts"
}, (opts) => getGuardianReports.__executeServer(opts));
const getGuardianReports = createServerFn({
  method: "GET"
}).middleware([requireSupabaseAuth]).handler(getGuardianReports_createServerFn_handler, async ({
  context
}) => {
  const db = context.supabase;
  const {
    data: admin,
    error: authError
  } = await db.rpc("community_moderator");
  if (authError || !admin) throw new Error("Chỉ quản trị viên được xem báo cáo lỗi.");
  const {
    supabaseAdmin
  } = await import("./client.server-D5ro3rAQ.mjs");
  const {
    data,
    error
  } = await supabaseAdmin.from("base_guardian_errors").select("id,fingerprint,kind,route,error_code,status,severity,analysis,occurrences,first_seen,last_seen,updated_at").order("last_seen", {
    ascending: false
  }).limit(100);
  if (error) throw new Error("Chưa tải được báo cáo AI Guardian.");
  return data ?? [];
});
export {
  getGuardianReports_createServerFn_handler
};
