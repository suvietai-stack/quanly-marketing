#!/usr/bin/env python3
"""Read-only production smoke checks. Never posts business data or writes to Base."""
import json
import os
import sys
import time
import urllib.error
import urllib.request

BASE = "https://base.suviet.vn"
RESULTS = []

def check(name, path, method, expected, content=None):
    start = time.monotonic()
    request = urllib.request.Request(
        BASE + path, method=method,
        headers={"User-Agent": "BaseGuardianHealth/1.0",
                 "Accept": "text/html,application/xhtml+xml" if method == "GET" else "application/json"},
        data=content)
    try:
        with urllib.request.urlopen(request, timeout=18) as response:
            status = response.status
            body = response.read(1024)
    except urllib.error.HTTPError as e:
        status = e.code
        body = e.read(512)
    except Exception as e:
        RESULTS.append({"test": name, "ok": False,
                        "reason": type(e).__name__, "elapsed_ms": int((time.monotonic()-start)*1000)})
        return
    ok = status in expected
    RESULTS.append({"test": name, "ok": ok, "http_status": status,
                    "elapsed_ms": int((time.monotonic()-start)*1000)})
    # Do not log response body: might contain session or operational details.

def main():
    check("homepage", "/", "GET", {200, 302, 303, 307, 308})
    check("guardian_admin_route", "/settings?tab=guardian", "GET", {200, 302, 303, 307, 308})
    check("guardian_cron_rejects_anonymous", "/api/public/guardian/cron", "POST", {401}, b"{}")
    check("guardian_fixer_rejects_anonymous", "/api/public/guardian/fix", "POST", {401}, b'{"action":"next"}')
    check("guardian_reporting_rejects_anonymous", "/api/public/guardian/report", "POST",
          {401}, b'{"kind":"javascript","route":"/","error_code":"Test"}')
    print(json.dumps({"base": BASE, "results": RESULTS}, ensure_ascii=False, indent=2))
    failed = [x["test"] for x in RESULTS if not x["ok"]]
    if failed:
        print("FAILED: " + ", ".join(failed), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
