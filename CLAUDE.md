# LeadsFinder – instructions for Claude

## Project
Simple local CRM (category > company, the company is the opportunity). React/TS/Tailwind UI served by a Spring Boot + SQLite backend; runs in the browser, started by LeadsFinder.bat (no Electron).
Plan: `docs/PLAN.md`, design: `docs/ARCHITECTURE.md`. Why each agent/skill exists: `docs/CLAUDE-SETUP.md`.

## Rules
- Code, comments and docs in **English**. User chat and the app UI text in Portuguese (PT).
- One branch per feature, one PR per branch, never commit straight to `main`.
- Comment code so each step is understandable; keep code as simple as possible. Prefer reuse over duplication.
- Security first: backend binds to 127.0.0.1 only, token auth, validated inputs, parameterized queries,
  SSRF protection on any URL fetch, no secrets in git, no `dangerouslySetInnerHTML`.
- Commit messages: short imperative subject (`feat: ...`, `chore: ...`, `fix: ...`).
