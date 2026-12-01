import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "node:crypto";

type ErrorPayload = { kind?: string; route?: string; error_code?: string; message?: string };
const generic = (v: unknown, limit: number) =>
  typeof v === "string" ? v.replace(/\s+/g, " ").slice(0, limit) : "";
const safeCode = (v: unknown) => generic(v, 80).replace(/[^a-zA-Z0-9_.:-]/g, "") || "unknown";

// @ts-ignore TanStack route typings are generated at build time; CI typecheck runs first.
export const Route = createFileRoute("/api/public/guardian/report")({
  server: { handlers: {
    POST: async ({ request }) => {
      try {
        if (Number(request.headers.get("content-length") || 0) > 2048)
          return Response.json({ ok: false }, { status: 413 });
        const raw = await request.text();
        if (raw.length > 2048) return Response.json({ ok: false }, { status: 413 });
        let input: ErrorPayload;
        try { input = JSON.parse(raw) as ErrorPayload; }
        catch { return Response.json({ ok: false }, { status: 400 }); }
        const kind = ["javascript", "promise", "manual"].includes(input.kind || "") ? input.kind! : "javascript";
        const route = generic(input.route, 160).split("?")[0].split("#")[0];
        if (!route.startsWith("/") || route.startsWith("//")) return Response.json({ ok: false }, { status: 400 });
        const error_code = safeCode(input.error_code);
        // Never retain raw JS exceptions, user input, URL params, stacktraces or PII.
        const fingerprint = createHash("sha256").update([kind, route, error_code].join("|")).digest("hex");
        const bearer = request.headers.get("Authorization") || "";
        if (!bearer.startsWith("Bearer ")) return Response.json({ ok: false }, { status: 401 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.auth.getUser(bearer.slice(7));
        if (error || !data.user) return Response.json({ ok: false }, { status: 401 });
        const db = supabaseAdmin as any;
        const { data: existing, error: lookupError } = await db.from("base_guardian_errors")
          .select("id, occurrences, last_seen, status").eq("fingerprint", fingerprint).maybeSingle();
        if (lookupError) throw lookupError;
        let newRecord: any = null;
        if (existing) {
          // Up to one increment per minute for a signature. Avoid notification storms.
          if (Date.now() - new Date(existing.last_seen).getTime() >= 60_000) {
            const { data: updated, error: updateError } = await db.from("base_guardian_errors")
              .update({ occurrences: existing.occurrences + 1, last_seen: new Date().toISOString(),
                ...(existing.status === "resolved" ? { status: "new", analysis: null } : {}) })
              .eq("id", existing.id).select("id,route,error_code,kind,status,severity,occurrences").maybeSingle();
            if (existing.status === "resolved") newRecord = updated;
            if (updateError) throw updateError;
          }
        } else {
          const { data: inserted, error: insertError } = await db.from("base_guardian_errors").insert({
            fingerprint, kind, route, error_code, message: "", user_id: data.user.id
          }).select("id,route,error_code,kind,status,severity,occurrences").maybeSingle();
          newRecord = inserted;
          if (insertError && insertError.code !== "23505") throw insertError;
        }
        if (newRecord) {
          try {
            const { guardianNotify } = await import("@/lib/guardian/guardian.server");
            await guardianNotify(newRecord, "Mới phát hiện, chờ GPT phân tích");
          } catch { console.warn("[Guardian] Zalo immediate notification failed"); }
        }
        return Response.json({ ok: true });
      } catch (e) {
        // Don't leak internal database errors or tokens to clients.
        console.error("[Guardian] event ingestion failed", e instanceof Error ? e.name : "error");
        return Response.json({ ok: false }, { status: 503 });
      }
    },
  } },
});
