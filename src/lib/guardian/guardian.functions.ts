import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Private error summary: admin only. No secret logs, tokens or user details are returned. */
export const getGuardianReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase as any;
    const { data: admin, error: authError } = await db.rpc("community_moderator");
    if (authError || !admin) throw new Error("Chỉ quản trị viên được xem báo cáo lỗi.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any).from("base_guardian_errors")
      .select("id,fingerprint,kind,route,error_code,status,severity,analysis,occurrences,first_seen,last_seen,updated_at")
      .order("last_seen", { ascending: false }).limit(100);
    if (error) throw new Error("Chưa tải được báo cáo AI Guardian.");
    return (data ?? []) as {
      id: string; fingerprint: string; kind: string; route: string;
      error_code: string; status: string; severity: string; analysis: string | null;
      occurrences: number; first_seen: string; last_seen: string; updated_at: string;
    }[];
  });
