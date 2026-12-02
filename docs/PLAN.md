# LeadsFinder – Plan

## Goal
Track the companies you want to sell websites/apps to: **category → company (= opportunity)**, with status, value,
notes and follow-up dates. Simple, modern, local, runs in the browser.

## History
| Phase | Result |
|---|---|
| 1 (PRs #1–#13) | First version: automatic lead search (OpenStreetMap/Google), website analyzer, scoring, map, Electron shell |
| 2 (PR #14) | Browser mode: Electron removed from the run path because Windows Smart App Control blocks unsigned `.exe` files |
| 3 (`feat/simple-crm`) | Reset to a simple manual CRM: removed search, analyzer, scoring, map, Google, Electron. New model + redesigned UI (Portuguese) |

## Next ideas (not built; each would be its own branch)
- Kanban board view per category
- Several contacts per company
- Reminders / calendar export
- Re-add website analysis as an optional button
