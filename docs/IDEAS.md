# Ideas that could change the project

Ranked by value for the real workflow (leads are collected from directories/Maps, then contacted one by one).
Each one would be its own branch. None is built yet.

| # | Idea | Why it matters | Effort |
|---|---|---|---|
| 1 | **Paste/CSV import with duplicate detection**: paste rows copied from a directory or Maps list (or a CSV), map the columns, skip leads already stored (same phone, email or name) | Typing leads one by one is the slowest part today; this removes it | Medium |
| 2 | **Website check + score**: one button per lead fetches the site (with an SSRF guard) and reports "no site / outdated / no mobile / no HTTPS", then suggests the potential | Finds *who is worth selling to* without opening each site; it was the original goal | Large |
| 3 | **Outreach drafts**: from the lead's data and notes, generate a short PT-PT message (call script, email) with the Claude API, shown for you to edit; nothing is sent | Turns "Sem resposta" follow-ups into 10-second actions | Medium |
| 4 | **Today view**: one screen with the leads to contact today ordered by potential, with call/email buttons and a one-click "Contactado / Sem resposta + next date" | Makes the CRM a daily routine instead of a table | Small |
| 5 | **Kanban by status**: drag a lead between stages | Visual pipeline | Medium |

Built: the inspiration gallery (a tab inside each category). Also built: the Projetos section (a checklist and deadline per client). Possible next: link inspirations to a project and show the project in the lead panel.

Recommendation: 4 (quick win), then 1, then 2. Ideas 2 and 3 send data outside the PC (websites / Claude API): they must be opt-in and documented.
