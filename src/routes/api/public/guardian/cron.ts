import { createFileRoute } from "@tanstack/react-router";
import { timingSafeEqual } from "node:crypto";

// @ts-ignore TanStack route typings are generated at build time; CI typecheck runs first.
export const Route = createFileRoute("/api/public/guardian/cron")({
  server: { handlers: {
    POST: async ({ request }) => {
      const expected = process.env.BASE_GUARDIAN_CRON_TOKEN || "";
      const received = request.headers.get("x-guardian-cron-token") || "";
      if (!expected || expected.length !== received.length ||
          !timingSafeEqual(Buffer.from(expected), Buffer.from(received))) {
        return new Response("Unauthorized", { status: 401 });
      }
      try {
        const { processGuardianErrors } = await import("@/lib/guardian/guardian.server");
        const result = await processGuardianErrors(5);
        return Response.json({ ok: true, ...result });
      } catch {
        console.warn("[Guardian] scheduled cycle failed");
        return Response.json({ ok: false }, { status: 503 });
      }
    },
  } },
});
