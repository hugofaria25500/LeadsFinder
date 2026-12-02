# Architecture

```
Electron (desktop/)  ──starts──▶  Spring Boot (backend/)  ──▶  SQLite file
      │                                  ▲
      └──── window loads app://leadsfinder (React UI, frontend/) ── HTTP + X-Api-Token ──┘
```

## Startup sequence
1. Electron picks a free port and creates a random token (new on every launch).
2. It starts `java -jar backend.jar` (installed app: the bundled JRE) with `LEADS_PORT`, `LEADS_API_TOKEN`, `LEADS_DB_PATH`.
3. `BackendApplication.main` applies a pending backup restore (if any), then Spring starts; Flyway migrates the DB.
4. Electron waits for `/api/health`, then opens the window. The preload script hands `{baseUrl, token}` to the UI.

## Backend packages (`com.leadsfinder.*`)
| Package | Purpose |
|---|---|
| `config` | Token filter, CORS, typed properties, SQLite date converters |
| `web` | Error handling (`GlobalExceptionHandler`), `PageResponse`, exceptions |
| `lead` | Lead entity, CRUD, notes, status history, kanban, opportunity score |
| `search` | `LeadProvider` interface; OSM + Google providers; geocoder; import with de-duplication |
| `analyzer` | `SsrfGuard`, `SafeFetcher`, `WebsiteAnalyzer` (explainable site score) |
| `dashboard` | Home screen numbers |
| `settings` | Key/value settings (write-only Google API key) |
| `backup` | CSV export, DB backup, validated restore |
| `http` | `HttpFetcher` for fixed, trusted API URLs |

Database changes are only made through Flyway files in `backend/src/main/resources/db/migration` (V1..V5).

## Frontend (`frontend/src`)
`api/client.ts` is the only code that calls the backend. Each screen lives in `features/<name>/`;
shared pieces live in `components/`. Server data is handled with TanStack Query, forms with React Hook Form + Zod.

## Security decisions
| Risk | Measure |
|---|---|
| Other programs / web pages calling the API | Loopback only + per-launch secret token (constant-time check) + CORS allow-list |
| Malicious lead website URLs (SSRF) | `SsrfGuard`: http(s) only, port allow-list, all resolved IPs must be public (incl. IPv6 embeddings), redirects re-checked, total deadline, size cap. *Accepted limit:* DNS rebinding |
| Injection | JPA/parameterized queries, fixed enum-based provider queries, validated DTOs, whitelisted sort fields, escaped LIKE |
| Untrusted third-party data | `FoundBusiness` cleans every field; UI renders text only (no `dangerouslySetInnerHTML`) |
| Electron | `contextIsolation`, `sandbox`, no `nodeIntegration`, navigation lock, minimal preload, CSP in production, `app://` protocol with path-traversal protection |
| Secrets | Google key stored only in the local DB, write-only through the API, never logged |
| Spreadsheet formula injection | CSV cells starting with `= + - @` are neutralised |
| Backup restore | Signature + `integrity_check` + schema-version check, staged and applied before the DB opens, old DB kept |

## Known limits
- OpenStreetMap coverage is incomplete: "no website tag" is stored as **unknown**, not "has no site".
- The installer is not code-signed, so Windows SmartScreen shows a warning on first run.
- The Google provider could not be tested against the real API during development (needs a key).

## Browser mode (added after Smart App Control blocked the Electron exe)
`LeadsFinder.bat` starts `javaw.exe -jar backend.jar` with `LEADS_OPEN_BROWSER=true` and `LEADS_STATIC_DIR=<ui folder>`.
- The backend serves the built UI (`WebConfig.addResourceHandlers`) and opens the browser on `http://127.0.0.1:PORT/#token=SECRET`.
  The token is in the URL *fragment* (never sent to servers); the UI stores it in `sessionStorage` and clears the address bar.
- `HostFilter` refuses any request whose Host is not localhost/127.0.0.1 (DNS-rebinding defence) and adds `nosniff` / `X-Frame-Options`.
- `instance.txt` (port + token, next to the DB) lets a second launch re-open the running instance instead of starting another server on the same DB.
- `/api/shutdown` exists only in this mode and backs the UI's Quit button.
- Trade-off: the token file and URL are readable by the same Windows user (same as the Electron command line); other users and web pages cannot use it.
