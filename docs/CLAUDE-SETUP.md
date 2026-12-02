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

## Skills (`.claude/skills/*/SKILL.md`)
A skill is a reusable recipe loaded when its description matches the task.
**Why:** repeatable steps give consistent results across features.

| Skill | Why it exists |
|---|---|
| `new-feature-branch` | Encodes the workflow: branch per feature -> review -> PR -> next step |
| `add-endpoint` | Same backend recipe every time (migration -> entity -> DTO -> service -> controller -> tests) |
| `add-react-feature` | Same frontend recipe every time (feature folder, Query hooks, Zod) |
| `security-checklist` | One checklist shared by me and `security-reviewer`, tailored to this app (SSRF, token, Host check) |

## Maintenance
When a rule keeps being repeated in chat, move it into `CLAUDE.md` or a skill and add a line here explaining why.
