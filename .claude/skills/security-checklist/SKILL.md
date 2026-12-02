---
name: security-checklist
description: Security checklist for LeadsFinder changes. Use before opening any PR, and from the security-reviewer agent.
---
- Backend listens on 127.0.0.1 only; every request needs the per-launch token.
- All inputs validated; DB access parameterized (no string-built SQL).
- Outbound fetches (website analyzer, providers): block private/loopback/link-local IPs, re-check after redirects,
  limit redirects, timeout, max response size, only http/https.
- No secrets/API keys in code, logs or git; read from env or local untracked config.
- Electron: contextIsolation true, nodeIntegration false, sandbox on, CSP set, preload exposes a minimal API,
  block navigation/new windows to external origins.
- Frontend: no `dangerouslySetInnerHTML`, no eval; external links open in the OS browser with `rel=noopener`.
- Errors do not leak stack traces; logs contain no personal data beyond what is needed.
- Dependencies: no unnecessary packages; prefer well-maintained ones.
