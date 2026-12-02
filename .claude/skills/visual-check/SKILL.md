---
name: visual-check
description: See the real UI in one command (screenshots of any page with sample data). Use after every visual or form change, before opening the PR.
---
`tools/screenshot.js` starts the built backend on a throw-away database, seeds sample leads (all statuses, overdue dates,
rated/unrated, missing website...), opens pages in headless Edge/Chrome and writes PNGs. Your real data is never touched.

1. Build both sides: `cd backend && ./mvnw package -DskipTests` and, from PowerShell in `C:\...`, `cd frontend && npm run build`.
2. `JAVA_HOME` must point to the JDK 25 (Claude's shell does not have it set).
3. `node tools/screenshot.js <outDir> / /categorias/clinicas-1 "/categorias/clinicas-1?lead=nova"`
   (routes are the hash routes from `frontend/src/routes.ts`; the seeded category has id 1).
4. Read the PNGs and check: contrast in the dark theme, truncation, alignment, empty values shown as "-", error states.
5. Fix and repeat. Mention in the PR what was checked.

States that need a click (error box after "Guardar" with missing fields) cannot be screenshotted this way: cover them with a
Zod unit test and say so.
