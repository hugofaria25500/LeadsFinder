# Session log

History of what each working session did, **newest first**, so any new session can see where the project stands.
Read this at the start of a session. Before the last PR of a session, add (or extend) that day's entry:
what was built, decisions and why, what was NOT verified, and what is still open. Keep each entry short.
Details of the design are in `ARCHITECTURE.md`; ideas not built yet are in `IDEAS.md`.

## 2026-12-09
- **Estados novos + Próxima ação** (V17): 9 estados (Novo, Tentativa de contacto, Decisor contactado, A preparar proposta,
  Proposta enviada, Em seguimento, Em negociação, Ganho, Perdido) com uma frase de ajuda no formulário, e um campo opcional
  "Próxima ação" (10 opções). Data fix: CONTACTED/NO_ANSWER → Tentativa de contacto, MEETING → Decisor contactado,
  PROPOSAL → Proposta enviada; a próxima ação foi preenchida a partir do estado antigo; o histórico automático foi reescrito.
- Lista de leads: coluna "Criada em" (data da lead) no lugar da data de próximo contacto (que passou a aparecer por baixo da
  próxima ação). Ordem por omissão: data da lead (nova → antiga) e depois localização A-Z; editar uma lead não a muda de sítio.
- Card de projeto: mostra "Criado em" e o prazo.
- Not verified: the migration on the user's real database (only on sample rows + empty test DB); clicking through the UI.
- Open: new leads start with no next action; restart `dev.bat` after merging (new migration).
- Created this log and made it part of the workflow (`CLAUDE.md`, `new-feature-branch` skill, `CLAUDE-SETUP.md`).
- Open: the user ran `npm run portable` from the repo root and got ENOENT. It must be run from `packaging/`
  (`cd packaging && npm run portable`, after clicking "Sair" in the installed app).

## 2026-12-07
- **Projetos** (#48, #49): `/projetos`. A project belongs to a lead picked by category, has a checklist ("Por fazer" / "Pronto"),
  deadline and notes. Progress and state are derived from the tasks. Migration V16 (`projects`, `project_tasks`), `/api/projects`.
  Deleting a lead or category keeps the project, without a client. `?projeto=<id>` / `?projeto=novo` open the panel / the form.
- Not verified: clicking through the UI (only API tests and screenshots), and the installed app.
- Not built: showing the project in the lead panel, linking inspirations to a project.

## 2026-12-03
- Lead list and look: compact list with key columns, green/red site dot, 11-step red-to-green potential colour (#35-#37),
  tinted edit/delete buttons with icons (#32), slowly drifting background glows (#45, #46).
- **Inspiração** gallery as a tab inside each category (#30-#34); no tags; click a card to edit.
- **Estatísticas** and **Vendas** (sale value on won leads; one-off, monthly and yearly **costs**; profit) (#38-#40).
- **Domínios** with expiry alerts, one-click renewal, cost flows into Vendas (#41).
- Persistence and packaging: backup restore verified, `portable.js` quote escaping (#43), a failed second start no longer deletes
  `instance.txt` (#44), `no-cache` on the UI so updates show up (#47). Data of the installed app: `%APPDATA%\LeadsFinder\`.
- Open ideas: automatic daily backups, `Atualizar.bat` one-click update, friendlier "close the app first" message in `portable.js`
  (`bundle.js` still prints a misleading "Now run: npm run portable"). The user reported the background glow not moving in
  their browser; it works in headless Edge and no result came back.

## 2026-12-02
- The app was rebuilt as a simple CRM (category > company); Electron, map, scoring and the website analyzer were removed (#15-#18).
- Dark theme, uncommon ports (backend 47821, frontend 47822), `dev.bat`, browser mode with a portable package (#14, #16-#20).
- Lead redesign: more statuses, location, potential 0-10, phone grouping, slug routes, clear history (#19-#29).
- Claude setup (agents, skills, `tools/screenshot.js`) rewritten for the new product (#28).
