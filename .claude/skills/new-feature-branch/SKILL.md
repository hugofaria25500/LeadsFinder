---
name: new-feature-branch
description: Start or finish a feature following the project git workflow (branch per feature, PR into main). Use when beginning or wrapping up a roadmap step.
---
Start:
1. `git checkout main && git pull`, then `git checkout -b <type>/<name>` (names in docs/PLAN.md).

Finish:
1. Run tests/build for the touched area.
2. Run the `security-reviewer` agent on the diff and fix real findings.
3. Commit with `feat:`/`chore:`/`fix:` prefix; push with `git push -u origin <branch>`.
4. Open a PR into `main` with `gh pr create` (summary + test notes). Never commit to `main` directly.
5. Move to the next step in docs/PLAN.md.
