# LeadsFinder

A simple CRM to track companies you want to sell websites/apps to. You create **categories** (e.g. "Dental clinics"),
add **companies** to them, and follow each opportunity from *New* to *Won/Lost* with notes, value and follow-up dates.
Everything runs in your browser and the data stays on your computer (no cloud).

## Stack
- **Backend:** Java 25 + Spring Boot 4, SQLite (one local file), Flyway migrations
- **Frontend:** React + TypeScript + Tailwind (Vite)
- **Packaging:** a portable folder with its own Java runtime; `LeadsFinder.bat` starts it and opens your browser

## Layout
| Folder | Purpose |
|---|---|
| `backend/` | Spring Boot API (127.0.0.1 only, token protected) that also serves the UI |
| `frontend/` | React UI |
| `packaging/` | Scripts that build the portable folder / zip |
| `docs/` | Plan, architecture, Claude setup rationale |
| `.claude/` | Agents and skills used by Claude Code |

## Use it (portable package)
```bash
cd packaging && npm run portable      # needs JDK 25 and Node on the build machine
```
This creates `packaging/release/LeadsFinder/` (and a `.zip`). Copy the folder anywhere and double-click **`LeadsFinder.bat`**:
your browser opens with the app. Click **Sair** (bottom of the left menu) to stop it.
Run `Create Desktop Shortcut.bat` once for a desktop icon. Data and log live in `%APPDATA%\LeadsFinder\`.
Opening it again while it runs just re-opens the browser on the running instance.

## Develop
```bash
# 1. backend (terminal 1)
cd backend && LEADS_API_TOKEN=dev-token ./mvnw spring-boot:run
# 2. frontend (terminal 2)
cd frontend && npm install && cp .env.example .env.local && npm run dev    # http://localhost:5173
```
Tests: `backend`: `./mvnw test` · `frontend`: `npm test`.
(On Windows run the frontend tests from a terminal whose drive letter is upper-case, e.g. PowerShell in `C:\...`; see the note in `docs/ARCHITECTURE.md`.)

## Data
Use **Dados e cópias** in the app to export a CSV, download a backup or restore one (restores apply on the next start).

More: `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/CLAUDE-SETUP.md`.

## Workflow
One branch per feature (`feat/...`, `fix/...`, `chore/...`), merged to `main` through a pull request.
