# LeadsFinder

Desktop CRM that finds local businesses (e.g. clinics), checks whether they have a website and
how good it is, and ranks them as sales opportunities for web/app services. Data stays local.

## Stack
- **Desktop:** Electron
- **Frontend:** React + TypeScript + Tailwind (Vite)
- **Backend:** Java 25 + Spring Boot, SQLite (local file)

## Layout
| Folder | Purpose |
|---|---|
| `backend/` | Spring Boot API, bound to 127.0.0.1 only |
| `frontend/` | React UI |
| `desktop/` | Electron shell that starts the backend and opens the window |
| `docs/` | Plan, architecture, Claude setup rationale |
| `.claude/` | Agents and skills used by Claude Code |

## Requirements
JDK 25, Node 20+. See `docs/PLAN.md` for the roadmap.

## Workflow
One branch per feature (`feat/...`, `chore/...`), merged to `main` through a pull request.

## Run (development)
```bash
# 1. Build the backend JAR (uses the Maven wrapper, no Maven install needed)
cd backend && ./mvnw package -DskipTests
# 2. Build the UI
cd ../frontend && npm install && npm run build
# 3. Start the desktop app (it launches the backend by itself)
cd ../desktop && npm install && npm start
```
For hot reload of the UI: run `npm run dev` in `frontend/`, then `npm run dev` in `desktop/`.
The backend needs `java` on PATH (or `JAVA_HOME` set).

## Tests
`backend`: `./mvnw test` · `frontend`: `npm test` · `desktop`: `npm test`

## Build the Windows installer
```bash
cd desktop && npm install && npm run dist
```
`npm run bundle` (called by `dist`) builds the backend jar and the UI, and creates a small bundled Java runtime with
`jlink`, so end users do not need Java. The installer is written to `desktop/release/`.
It is **not code-signed**, so Windows SmartScreen will warn on first run ("More info" -> "Run anyway").

## Where is my data?
In the per-user app data folder (Windows: `%APPDATA%\leadsfinder-desktop\leadsfinder.db`). Use **Settings -> Your data**
to export a CSV, download a backup or restore one (restores apply the next time the app starts).

More: `docs/ARCHITECTURE.md`, `docs/PLAN.md`, `docs/CLAUDE-SETUP.md`.

## Browser mode (no Electron, no installer)
Windows Smart App Control blocks unsigned `.exe` files such as Electron. Browser mode avoids them: the backend runs on the
bundled (signed) Java, serves the UI itself and opens your default browser.
```bash
cd desktop && npm install && npm run portable
```
This creates `desktop/release/LeadsFinder/` (and `LeadsFinder-portable.zip`). Copy the folder anywhere and double-click
`LeadsFinder.bat`. Use **Quit LeadsFinder** in the app to stop it. Data and log: `%APPDATA%\LeadsFinder\`.
Starting it again while it runs just re-opens the browser on the running instance.
