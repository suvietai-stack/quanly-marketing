#!/usr/bin/env python3
"""Immediate per-issue Zalo OA alert from a GitHub issue event."""
import json
import os
import re
import urllib.request

def send(text):
    token = os.getenv("ZALO_OA_ACCESS_TOKEN")
    uid = os.getenv("ZALO_ADMIN_UID")
    if not token or not uid or os.getenv("ZALO_OA_CS_ALLOWED") != "true":
        print("Zalo OA eligibility or credentials missing. Alert logged:", text)
        return
    body = json.dumps({"recipient": {"user_id": uid}, "message": {"text": text[:1900]}}).encode()
    request = urllib.request.Request("https://openapi.zalo.me/v3.0/oa/message/cs",
                 data=body, method="POST",
                 headers={"access_token": token, "Content-Type": "application/json"})
    with urllib.request.urlopen(request, timeout=30) as response:
        result = json.loads(response.read())
    if result.get("error") != 0:
        raise RuntimeError("Zalo OA delivery error " + str(result.get("error")))

def main():
    with open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8") as f:
        event = json.load(f)
    issue = event.get("issue", {})
    if not issue or "pull_request" in issue:
        return
    labels = [label.get("name", "") for label in issue.get("labels", [])]
    if "base-bug" not in labels:
        return
    action = event.get("action", "")
    if action not in ("opened", "labeled", "closed", "reopened"):
        return
    # Avoid duplicate notifications on unrelated labels.
    if action == "labeled" and event.get("label", {}).get("name") != "base-bug":
        return
    number = str(issue.get("number", "?"))
    title = re.sub(r"[\\r\\n\\t]+", " ", issue.get("title", ""))[:140]
    severity = next((x for x in ["critical", "high", "medium", "low"] if x in labels), "chua phan loai")
    status = "Da dong (chua xac minh da fix)" if action == "closed" else ("Mo lai" if action == "reopened" else "Moi ghi nhan")
    message = ("BASE AI GUARDIAN | CANH BAO TUNG LOI\\n"
               + "Ma loi: #" + number + "\\n"
               + "Loi: " + title + "\\n"
               + "Muc do: " + severity + "\\n"
               + "Trang thai: " + status + "\\n"
               + "Chi tiet: " + issue.get("html_url", ""))
    print(message)
    send(message)

if __name__ == "__main__":
    main()
