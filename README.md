# LeadsFinder

Desktop CRM that finds local businesses (e.g. clinics), checks whether they have a website and
how good it is, and ranks them as sales opportunities for web/app services. Data stays local.

## Stack
- **Desktop:** Electron
- **Frontend:** React + TypeScript + Tailwind (Vite)
- **Backend:** Java 21 + Spring Boot, SQLite (local file)

## Layout
| Folder | Purpose |
|---|---|
| `backend/` | Spring Boot API, bound to 127.0.0.1 only |
| `frontend/` | React UI |
| `desktop/` | Electron shell that starts the backend and opens the window |
| `docs/` | Plan, architecture, Claude setup rationale |
| `.claude/` | Agents and skills used by Claude Code |

## Requirements
JDK 21, Node 20+. See `docs/PLAN.md` for the roadmap.

## Workflow
One branch per feature (`feat/...`, `chore/...`), merged to `main` through a pull request.
