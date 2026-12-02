---
name: new-feature-branch
description: Start and finish a change with the project git workflow (one branch per change, squash-merge PR into main). Use for every change, however small.
---
Start
1. `git checkout main && git pull`, then `git checkout -b <feat|fix|chore>/<short-name>`. Never commit on `main`.

Finish (do all of it unless the user says to stop before merging)
1. Tests and build of what you touched:
   - frontend: from PowerShell in `C:\...` (upper-case drive, or Vitest breaks) `npm test` and `npm run build`
   - backend: `JAVA_HOME=<JDK 25> ./mvnw -q test`
2. UI change? Run the `visual-check` skill. Schema change? Use `add-lead-field`.
3. Security-relevant change (input, URLs, files, auth)? Run the `security-reviewer` agent and fix real findings.
4. Commit: short imperative subject (`feat: ...`), end with the Co-Authored-By line from the session.
5. `git push -u origin <branch>`; `gh pr create --base main` (needs `export PATH="$PATH:/c/Program Files/GitHub CLI"` in Claude's bash);
   `gh pr merge --squash --delete-branch`; `git checkout main && git pull`.
6. Report in Portuguese: what changed, what was verified, what could NOT be verified, and any restart the user must do
   (new migration -> restart `dev.bat`).
