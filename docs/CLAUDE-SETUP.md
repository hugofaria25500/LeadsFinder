# Claude Code setup – what and why

Claude Code reads these files so every session follows the same rules instead of relying on chat memory.

## `CLAUDE.md` (repo root)
Loaded automatically each session. Holds the permanent rules: language, git workflow, security baseline, comment style.
**Why:** one place for rules that apply to everything, so they are never forgotten or repeated in prompts.

## Agents (`.claude/agents/*.md`)
An agent is a specialist with its own instructions and limited tools, running in a separate context.
**Why:** each stays focused on one area, and big file reads stay out of the main conversation.

| Agent | Why it exists | Tools |
|---|---|---|
| `backend-dev` | Enforces layering, DTOs, validation, Flyway and SSRF rules in Java code | read/write |
| `frontend-dev` | Enforces the React structure, shared API client, Zod forms, no unsafe HTML | read/write |
| `security-reviewer` | Independent second look at each diff; **read-only** by design so it cannot silently "fix" things | read-only |
| `code-commenter` | Delivers the "understand every line" requirement without touching logic | edit only |
| `qa-verifier` | Proves a change works (tests, builds, screenshots) and lists what it could NOT check; first stop for "it does not work" (is the running backend stale?). Cannot edit code | read + run |

## Skills (`.claude/skills/*/SKILL.md`)
A skill is a reusable recipe loaded when its description matches the task.
**Why:** repeatable steps give consistent results across features.

| Skill | Why it exists |
|---|---|
| `new-feature-branch` | Encodes the workflow: branch per feature -> review -> PR -> next step |
| `add-endpoint` | Same backend recipe every time (migration -> entity -> DTO -> service -> controller -> tests) |
| `add-react-feature` | Same frontend recipe every time (feature folder, Query hooks, Zod) |
| `security-checklist` | One checklist shared by me and `security-reviewer`, tailored to this app (token, Host check, CSV injection, backup restore, links) |
| `add-lead-field` | Adding one field touches about 10 files in a fixed order; forgetting one (for example the DTO) makes the value silently not save. This lists them all |
| `visual-check` | Screenshots of any page with seeded data in one command (`tools/screenshot.js`), so UI work is looked at, not assumed |

## Tools (`tools/`)
- `screenshot.js`: starts the built backend on a temporary database, seeds sample leads, screenshots pages in headless Edge/Chrome.
  Built because UI changes were being verified by guessing; now it takes one command and never touches real data.

## What changed in this setup and why (2026-12)
- Skills and agents were rewritten after the product changed (Electron and map removed, "lead" model, dark design, ports, routes);
  they still described the old app (SSRF analyzer, PLAN.md).
- Added what was repeated by hand most often: the field checklist, the screenshot check, the verification agent and the Windows notes
  in `CLAUDE.md` (drive-letter Vitest bug, JAVA_HOME, heredoc quirks).
- Lesson baked in: a long-running dev backend does not see new migrations, so changes that need a restart must say so.
- `docs/IDEAS.md` keeps ranked product ideas so "what next" is a decision, not a guess.

- `docs/SESSIONS.md` (2026-12-09): a newest-first log of what each session did. Chat memory does not carry over, so a new session reads it to know
  the state; the `new-feature-branch` skill and `CLAUDE.md` make updating it part of every change.

## Maintenance
When a rule keeps being repeated in chat, move it into `CLAUDE.md` or a skill and add a line here explaining why.
