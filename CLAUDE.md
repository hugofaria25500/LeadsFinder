# LeadsFinder – instructions for Claude

## Project
Local desktop CRM for finding and qualifying business leads. Electron + React/TS/Tailwind + Spring Boot + SQLite.
Roadmap: `docs/PLAN.md`. Why each agent/skill exists: `docs/CLAUDE-SETUP.md`.

## Rules
- Code, comments and docs in **English**. User chat in Portuguese (PT).
- One branch per feature, one PR per branch, never commit straight to `main`.
- Comment code so each step is understandable; keep code as simple as possible. Prefer reuse over duplication.
- Security first: backend binds to 127.0.0.1 only, token auth, validated inputs, parameterized queries,
  SSRF protection on any URL fetch, no secrets in git, Electron `contextIsolation` on / `nodeIntegration` off.
- Commit messages: short imperative subject (`feat: ...`, `chore: ...`, `fix: ...`).
