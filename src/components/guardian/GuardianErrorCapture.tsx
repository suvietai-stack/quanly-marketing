import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const recent = new Map<string, number>();

/** Minimal error telemetry. Never sends URL parameters, input values, stack traces or tokens. */
export function GuardianErrorCapture() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const report = async (kind: "javascript" | "promise", code: string) => {
      const route = window.location.pathname.slice(0, 160);
      const signature = kind + ":" + route + ":" + code;
      const now = Date.now();
      if (now - (recent.get(signature) || 0) < 60_000) return;
      recent.set(signature, now);
      // Bound memory in long-lived mobile sessions.
      if (recent.size > 100) recent.clear();
      try {
        const { data } = await supabase.auth.getSession();
        if (!active || !data.session?.access_token) return;
        await fetch("/api/public/guardian/report", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + data.session.access_token },
          body: JSON.stringify({ kind, route, error_code: code }),
          keepalive: true,
        });
      } catch { /* telemetry must never interrupt business workflows */ }
    };
    const onError = (event: ErrorEvent) => {
      // Error names are generic and intentionally do not contain customer text.
      const code = event.error?.name === "TypeError" ? "TypeError" :
        event.error?.name === "ReferenceError" ? "ReferenceError" : "RuntimeError";
      void report("javascript", code);
    };
    const onRejection = () => { void report("promise", "UnhandledRejection"); };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      active = false;
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
