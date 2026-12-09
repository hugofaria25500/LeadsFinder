# Architecture

```
LeadsFinder.bat ──▶ javaw.exe -jar backend.jar ──▶ SQLite file (%APPDATA%\LeadsFinder)
                          │  serves the React UI and the API on http://127.0.0.1:47821
                          └──▶ opens your default browser on  http://127.0.0.1:47821/#token=SECRET
```

There is no Electron: Windows Smart App Control blocks unsigned `.exe` files, but allows the signed Java runtime.
A single Java process is both the web server and the API.

## Data model (Flyway V7)
`categories` (name, colour) → `companies` (a **lead**: the company *is* the opportunity; required: company, category, lead date and a phone or an email;
optional: contact person, website, notes, next contact, and the sale value in euros (V13, stored as cents, kept only while the status is WON, typed in the lead form); status NEW / CONTACT_ATTEMPT / DECISION_MAKER / PREPARING_PROPOSAL / PROPOSAL_SENT / FOLLOW_UP / NEGOTIATION / WON / LOST, and an optional next action CALL / SEND_MESSAGE / REQUEST_INFO / PREPARE_PROPOSAL / SEND_PROPOSAL / PRESENT_PROPOSAL / FOLLOW_UP / CLOSE / AFTER_SALE / LATER (V17 renamed the old statuses and filled the action; the list sorts by lead date, then location A-Z, so editing never moves a lead))
→ `company_notes` (your history entries + automatic "status changed" lines). The UI calls them "leads"; the code keeps the
name `Company`. Migrations V1–V5 belong to the earlier lead-finder design; V6 drops those tables; V7 turns "opportunity" into "notes", removes the value and adds the lead date.
`expenses` (V14: name, amount in cents, start date, ONCE/MONTHLY/YEARLY, optional end date, optional lead) are the business costs; `Expense.occursIn(month)` is the single rule used for totals, the monthly chart and the per-sale cost (`/api/expenses`, `/api/finance`). Deleting a lead keeps its costs and unlinks them.
`domains` (V15: name, client lead, registrar, registered/expires dates, annual cost; `/api/domains`, `POST /{id}/renew` = +1 year) track client domains. `Domain.asYearlyCost()` turns each one into a yearly cost (one payment at registration and one per renewal), so it flows into `/api/finance` and the per-sale costs. The UI shows days left, a red badge in the menu and a card on the home page for domains expiring within 30 days.
`projects` and `project_tasks` (V16; `/api/projects`) are the website projects: each belongs to a lead (kept, without a client, if the lead is deleted) and has a checklist. Progress and state (not started, in progress, done) are derived from the tasks. The UI is `features/projects` (`/projetos`, `?projeto=<id>` or `?projeto=novo`).
`inspirations` (V10; title, http(s) address, notes, preview picture; V12 dropped the tags) is the gallery of sites you like; each belongs to a category (V11) and shows in that category's "Inspiração" tab (`?tab=inspiracao`), and goes when the category is deleted. The picture is shrunk in the browser to a small JPEG and stored inline as a validated `data:image/...` URL; nothing is fetched from the internet. It is not tied to single leads yet; projects do not link to inspirations yet.

## Backend packages (`com.leadsfinder.*`)
| Package | Purpose |
|---|---|
| `crm` | Categories, companies, notes, inspirations, dashboard, statistics (`/api/stats`) and sales (`/api/sales`, computed in memory by `StatsService`; a sale's date is its last "→ WON" history line, or the last edit if that line was cleared). `Dtos` holds every request/response shape and its validation |
| `config` | Token filter, Host filter, CORS, static UI serving, typed properties, SQLite date converters |
| `web` | Central error handling, `PageResponse`, exceptions |
| `launcher` | Opens the browser, remembers the running instance, `/api/shutdown` (only when `leads.open-browser=true`) |
| `backup` | CSV export, DB backup, validated restore |

## Frontend (`frontend/src`)
`api/client.ts` is the only code that calls the backend; `api/session.ts` reads the token from the URL fragment.
`components/ui.tsx` is the small design kit (Button, Field, Card, Modal, Drawer...). Screens live in `features/crm`
(Home, Category, company drawer), `features/inspiration` (gallery), `features/stats` (Estatísticas, `/estatisticas`), `features/sales` (Vendas, `/vendas`) and `features/data`. Server data uses TanStack Query, forms use React Hook Form + Zod.
The open company is kept in the URL (`#/categorias/clinicas-1?lead=5` (name for people, trailing id for the app, so renames never break links); all addresses live in `frontend/src/routes.ts`).

## Security decisions
| Risk | Measure |
|---|---|
| Other programs / web pages calling the API | Loopback only + secret token on every `/api` call (constant-time check) + CORS allow-list |
| DNS rebinding | `HostFilter` refuses any Host other than localhost / 127.0.0.1 |
| Token leakage | Token travels in the URL *fragment* (never sent to servers), is kept in `sessionStorage` and removed from the address bar |
| Injection | JPA/parameterized queries, validated DTOs, whitelisted sort fields, escaped LIKE, colour names from a fixed list |
| XSS | React renders text only (no `dangerouslySetInnerHTML`); production CSP; `nosniff` and `X-Frame-Options: DENY` |
| Spreadsheet formula injection | CSV cells starting with `= @ + -` are neutralised (phone numbers stay readable) |
| Backup restore | Signature + `integrity_check` + schema-version check, staged and applied before the DB opens, old DB kept |
| Secrets | None stored: the app has no external services or API keys |

The token file `instance.txt` and the browser URL are readable by the same Windows user (like any process argument);
other users and web pages cannot use them.

## Known limits
- The category page loads up to 100 companies at a time (search narrows it down).
- Frontend tests must run from a terminal with an upper-case drive letter on Windows (`C:\` not `c:\`), otherwise Vitest loads two copies of itself.
- The server keeps running until you press **Sair**; closing the browser tab does not stop it.
