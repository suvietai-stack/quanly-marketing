#!/usr/bin/env python3
"""Guardian auto-fix: source-bound patch -> build -> draft PR. No auto merge/deploy."""
import json
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
BASE = "https://base.suviet.vn"
TOKEN = os.getenv("BASE_GUARDIAN_CRON_TOKEN", "")
REPO = os.getenv("GITHUB_REPOSITORY", "suvietai-stack/quanly-marketing")
GH_TOKEN = os.getenv("GH_TOKEN", "")
MAX_PATCH = 16000

def api(payload):
    data = json.dumps(payload).encode()
    req = urllib.request.Request(BASE + "/api/public/guardian/fix", data=data,
             method="POST", headers={"Content-Type":"application/json",
                                    "x-guardian-cron-token":TOKEN,
                                    "User-Agent":"base-guardian-fixer/1.0"})
    with urllib.request.urlopen(req, timeout=95) as response:
        return json.loads(response.read().decode())

def run(*args, check=True):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, check=check)

def route_file(route):
    if not re.fullmatch(r"/[a-zA-Z0-9/_-]{1,100}",route): return None
    p = "src/routes/" + route.lstrip("/") + ".tsx"
    if any(s in p.lower() for s in (
      "auth","permission","role","settings","finance","payment","billing","salary",
      "admin","account","secret","security","supabase","integration","api","guardian","organization"
    )): return None
    file = ROOT / p
    return p if file.is_file() and not file.is_symlink() and file.stat().st_size < 17500 else None

def valid_patch(patch,path):
    if not patch or len(patch)>MAX_PATCH or "\0" in patch: return False
    lines=patch.splitlines()
    if [s for s in lines if s.startswith("--- ")] != ["--- a/"+path]: return False
    if [s for s in lines if s.startswith("+++ ")] != ["+++ b/"+path]: return False
    if not any(s.startswith("@@ ") for s in lines): return False
    if not patch.startswith(("diff --git a/"+path+" b/"+path+"\n","--- a/"+path+"\n")): return False
    if any(s.startswith(("rename ","copy ","new file ","deleted file ","Binary files","GIT binary patch",
                         "old mode","new mode")) for s in lines): return False
    return True

def main():
    if len(TOKEN)<24 or not GH_TOKEN:
        raise RuntimeError("Guardian fixer not configured; no changes made")
    if REPO != "suvietai-stack/quanly-marketing":
        raise RuntimeError("Unexpected repository")
    current = api({"action":"next"})
    issue=current.get("issue")
    if not issue:
        print("No eligible analyzed Base errors; nothing to fix")
        return
    uuid=issue["id"]
    branch="guardian/fix-"+uuid[:8]
    path=route_file(issue.get("route",""))
    if not path:
        api({"action":"result","id":uuid,"outcome":"failed",
             "detail":"Không có file route đơn lẻ an toàn để tự sửa; cần kỹ thuật viên"})
        return
    try:
        source=(ROOT/path).read_text(encoding="utf8")
        response=api({"action":"propose","id":uuid,"path":path,"source":source})
        if not response.get("ok"):
            raise ValueError("AI patch generation unavailable")
        patch=response.get("patch","")
        if not valid_patch(patch,path):
            raise ValueError("AI did not provide a safe, applicable patch")
        git=lambda *args,check=True:run("git",*args,check=check)
        if git("status","--porcelain").stdout.strip():
            raise RuntimeError("Working tree is not clean")
        git("config","user.name","base-ai-guardian[bot]")
        git("config","user.email","41898282+github-actions[bot]@users.noreply.github.com")
        git("checkout","-b",branch)
        p=ROOT/".guardian-fix.patch"
        p.write_text(patch,encoding="utf8")
        try:
            git("apply","--check",str(p))
            git("apply",str(p))
        finally:
            p.unlink(missing_ok=True)
        changed=git("diff","--name-only").stdout.splitlines()
        if changed != [path]:
            raise RuntimeError("Unexpected changes")
        # Don't allow changes in security-sensitive files even when route is safe.
        build=run("bun","run","build",check=False)
        if build.returncode:
            raise RuntimeError("Build failed; candidate rejected")
        types=run("bunx","tsc","--noEmit",check=False)
        if types.returncode:
            raise RuntimeError("Typecheck failed; candidate rejected")
        git("add","--",path)
        git("commit","-m","fix(guardian): candidate "+uuid[:8])
        git("push","origin",branch)
        pr=run("gh","pr","create","--draft","--base","main","--head",branch,
               "--title","[AI Guardian] Candidate fix ERR-"+uuid[:8].upper(),
               "--body","Candidate for Base error "+uuid+
                 ".\n\nAI-generated code change. Build and TypeScript passed."
                 "\n**Human review required: no automatic merge, deploy or status 'resolved'.**")
        if pr.returncode or not pr.stdout.strip():
            raise RuntimeError("Unable to create draft PR")
        url=pr.stdout.strip().splitlines()[-1]
        print("Created candidate PR:",url)
        api({"action":"result","id":uuid,"outcome":"pr_opened","pr_url":url})
    except Exception as exc:
        print("Guardian patch rejected:",type(exc).__name__,str(exc)[:200],file=sys.stderr)
        try:
            api({"action":"result","id":uuid,"outcome":"failed","detail":str(exc)[:250]})
        except Exception:
            print("Could not report failure to Base",file=sys.stderr)
        raise

if __name__ == "__main__":
    if sys.argv[1:] == ["--probe"]:
        if len(TOKEN) < 24: raise RuntimeError("Guardian cron token not configured")
        item = api({"action":"next"}).get("issue")
        found = bool(item)
        print("Eligible analyzed Base errors:", 1 if found else 0)
        if os.getenv("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"], "a") as output:
                output.write("has_work=" + ("true" if found else "false") + "\n")
    else:
        main()
