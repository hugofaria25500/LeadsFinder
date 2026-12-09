# LeadsFinder – instructions for Claude

## Project
Simple local CRM (category > company, the company is the opportunity). React/TS/Tailwind UI served by a Spring Boot + SQLite backend; runs in the browser, started by LeadsFinder.bat.
Design: `docs/ARCHITECTURE.md`. Why each agent/skill exists: `docs/CLAUDE-SETUP.md`. Product ideas: `docs/IDEAS.md`. History of past sessions: `docs/SESSIONS.md` (read it first).
The UI says "lead"; in code a lead is the `Company` entity. Dev ports: backend 47821, frontend 47822.

## Rules
- Code, comments and docs in **English**. User chat and the app UI text in Portuguese (PT).
- One branch per feature, one PR per branch, never commit straight to `main`.
- Comment code so each step is understandable; keep code as simple as possible. Prefer reuse over duplication.
- Security first: backend binds to 127.0.0.1 only, token auth, validated inputs, parameterized queries,
  SSRF protection on any URL fetch, no secrets in git, no `dangerouslySetInnerHTML`.
- Commit messages: short imperative subject (`feat: ...`, `chore: ...`, `fix: ...`).
- Use the skills: `new-feature-branch` (every change), `add-lead-field`, `visual-check` (look at UI changes before the PR), `add-endpoint`, `add-react-feature`.
- Keep `docs/SESSIONS.md` current: before the last PR of a session add that day's summary (done, decisions, not verified, open).
- A change is done when it was verified (tests + screenshots) and the report says what was NOT verified.

## Environment notes (Windows)
- Claude's bash has a lower-case `c:` drive: run Vitest from PowerShell in `C:\...`. Set `JAVA_HOME` (JDK 25 in `C:\Program Files\Eclipse Adoptium`) yourself.
- `gh` needs `export PATH="$PATH:/c/Program Files/GitHub CLI"`. Bash heredocs containing apostrophes break: write files with the Write tool or a Node script.
- The user's `dev.bat` backend keeps running old code: after a migration, new field or new status, tell them to restart `dev.bat`.
