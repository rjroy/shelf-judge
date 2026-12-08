# Agent Instructions

This project uses **projman** for issue tracking and project knowledge. The
active project is `shelfjudge`; session location determines the active
project, and model inputs cannot override mutation authority.

## Quick Reference

- `projman_work()` — ready and in-progress work for the active project
- `projman_refresh()` — current issues and knowledge
- `projman_issue_find({query?, project?})` — find issues by ID or title, including blocked and closed ones
- `projman_issue_get({id})` then `projman_issue_patch({id, revision, changes})` — read an issue, then edit or reparent it
- `projman_issue_claim` — claim ready work atomically; release with its epoch and generation, or take over with `previousSession` and that token
- `projman_issue_create` — create an issue in the active project
- `projman_knowledge_get/add/patch/remove` — explicitly scoped project knowledge; patch and remove require the current revision
- `projman_knowledge_import` — import source as a pending proposal for an assigned curator and independent reviewer; use `projman_knowledge_redispatch` if dispatch needs retrying

## Rules

- Use projman for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Do not create ad hoc memory files; keep persistent project knowledge in projman knowledge
- Knowledge imports need an assigned curator to stage a candidate and an independent assigned reviewer to accept or reject it; preserve conflicts for operator decision
- Mutations are scoped to the active project; use explicit `{project, id}` refs only when naming another project

## Session Completion

This protocol applies when ending an implementation workflow. It is
subordinate to explicit user, repository, and orchestrator instructions.

1. **File issues for remaining work** — create projman issues for anything that needs follow-up
2. **Run quality gates** (if code changed) — tests, linters, builds
3. **Update issue status** — close finished work, update in-progress items
4. **Handle git** — do not run git commits, git pushes, or remote sync unless explicitly asked. At handoff, report changed files, validation, and suggested next commands
5. **Hand off** — summarize changes, validation, and issue status

**Critical rules:**

- Explicit user or orchestrator instructions override this guidance.
- Do not commit or push without a clear authority from the current user request.
- If a required sync or push is blocked, stop and report the exact command and error.

## Lore authority

Treat `.lore/reference/` as current authority. The following mixed-era specs
are pending reconciliation: `.lore/work/specs/mvp.md`,
`.lore/work/specs/tournament/tournament-ranking.md`,
`.lore/work/specs/features/previously-owned.md`,
`.lore/work/specs/collection/game-links.md`,
`.lore/work/specs/fitness/utility-curves.md`, and
`.lore/work/specs/infra/daemon-logger.md`. Preserve their discoverability, but
follow each file's authority notice and named current references rather than
treating them as a blanket contract. Other files in `.lore/work/specs/` may be
new or draft work; use their own status and authority notices.

## Non-Interactive Shell Commands

**ALWAYS use non-interactive flags** with file operations to avoid hanging on confirmation prompts.

Shell commands like `cp`, `mv`, and `rm` may be aliased to include `-i` (interactive) mode on some systems, causing the agent to hang indefinitely waiting for y/n input.

**Use these forms instead:**

```bash
# Force overwrite without prompting
cp -f source dest           # NOT: cp source dest
mv -f source dest           # NOT: mv source dest
rm -f file                  # NOT: rm file

# For recursive operations
rm -rf directory            # NOT: rm -r directory
cp -rf source dest          # NOT: cp -r source dest
```

**Other commands that may prompt:**

- `scp` - use `-o BatchMode=yes` for non-interactive
- `ssh` - use `-o BatchMode=yes` to fail instead of prompting
- `apt-get` - use `-y` flag
- `brew` - use `HOMEBREW_NO_AUTO_UPDATE=1` env var