---
name: security-checklist
description: Security checklist for LeadsFinder changes. Use before opening any PR, and from the security-reviewer agent.
---
- Backend listens on 127.0.0.1 only; every /api request needs the per-launch token; Host header checked.
- All inputs validated; DB access parameterized (no string-built SQL).
- Outbound fetches (any future URL fetch): block private/loopback/link-local IPs, re-check after redirects,
  limit redirects, timeout, max response size, only http/https.
- No secrets/API keys in code, logs or git; read from env or local untracked config.
- Frontend: no `dangerouslySetInnerHTML`, no eval; external links open in the OS browser with `rel=noopener`.
- Errors do not leak stack traces; logs contain no personal data beyond what is needed.
- Dependencies: no unnecessary packages; prefer well-maintained ones.
- CSV export: cells that start with `= + - @` are neutralised (`CsvWriter`); keep it that way when adding columns.
- Backup restore: signature + `integrity_check` + schema-version check before replacing the database; never relax it.
- Links built from user data: only `http(s)` for websites, `tel:` / `mailto:` for phone and email; never `javascript:`.
