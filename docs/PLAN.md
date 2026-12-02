# LeadsFinder – Plan

## Goal
Find local businesses (initial niche: clinics) near the user, detect whether they have a website and whether it is
outdated, and manage them as sales leads in a local CRM.

## Decisions
- **Lead source:** swappable `LeadProvider` interface. First provider: OpenStreetMap (Overpass) – free, no key.
  Later: optional Google Places provider (user supplies a key).
  OSM has weaker coverage, so a missing website is stored as "not found", not "has none".
- **Website analysis:** own checks (HTTPS, viewport meta, copyright year, CMS/tech, response time, broken links).
  Optional PageSpeed Insights.
- **DB:** SQLite file, migrations with Flyway.
- **Location:** "near me" via device/IP location with manual override; refine later with the map.
- **Language:** English for code/comments/docs.

## Architecture
```
backend/   Spring Boot (Java 21, Maven wrapper), SQLite, 127.0.0.1 only
frontend/  React + TS + Vite + Tailwind
desktop/   Electron: starts backend on a random port with a per-launch secret token
```
Security: contextIsolation on, no nodeIntegration, CSP, loopback-only API + token, Bean Validation,
parameterized queries, SSRF blocking on site fetches, timeouts/size limits, secrets outside git.

## Steps (one branch + PR each)
| # | Branch | Content |
|---|---|---|
| 0 | `chore/project-setup` | gitignore, README, CLAUDE.md, plan, folders |
| 1 | `chore/claude-setup` | agents, skills, `docs/CLAUDE-SETUP.md` |
| 2 | `feat/backend-skeleton` | Spring Boot, SQLite, Flyway, health, errors, token auth |
| 3 | `feat/frontend-skeleton` | Vite, React, TS, Tailwind, layout, router, HTTP client |
| 4 | `feat/electron-shell` | window, backend lifecycle, secure bridge, dev scripts |
| 5 | `feat/leads-crud` | Lead entity/endpoints, list/filter/sort, detail, manual create/edit |
| 6 | `feat/crm-pipeline` | statuses, notes, history, follow-ups, kanban |
| 7 | `feat/lead-search` | `LeadProvider`, OSM provider, search by niche + radius, dedupe |
| 8 | `feat/website-analyzer` | safe crawler, site score with explainable reasons |
| 9 | `feat/lead-scoring` | opportunity score (no/weak site + contactability) |
| 10 | `feat/map-view` | Leaflet map, distance filters |
| 11 | `feat/google-places-provider` | optional provider with user key |
| 12 | `feat/export-backup` | CSV export, DB backup/restore |
| 13 | `chore/packaging` | Windows installer with bundled JRE |

## Prerequisites
JDK 21, Node 20+, GitHub CLI (for PRs).
