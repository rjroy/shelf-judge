# Agent Instructions

## Branches, pull requests, and deployment

- Create a task branch from the latest `origin/master` before making changes,
  or continue on the existing branch for an open PR. Never commit or push
  directly to `master`. This applies to documentation and small fixes too.
- Verify the changes, commit on the task branch, push it, and open or update
  a pull request against `master`. Stop at the PR. Do not merge it.
- Do not deploy, restart the live services, or modify the installation in
  `~/Applications/shelf-judge`. Leave rollout to the existing update process.
  Verify fixes in isolation, even when the running app lacks the fix.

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

<!-- BEGIN WAYSTATION INTEGRATION v:2 -->
## Waystation

Project work for this repository is tracked in Waystation. Mutations are
scoped to the active project, and model inputs cannot override mutation
authority. Use Waystation for all durable task tracking; do not duplicate or
drop work by tracking it in a parallel system.

### Quick Reference

- `waystation_work()` — ready and in-progress work for the active project
- `waystation_refresh()` — current issues and knowledge
- `waystation_issue_find({query?, project?})` — find issues by ID or title, including blocked and closed ones
- `waystation_issue_get({id})` then `waystation_issue_patch({id, revision, changes})` — read an issue, then edit or reparent it
- `waystation_issue_claim` — claim ready work atomically; release with its epoch and generation, or take over with `previousSession` and that token
- `waystation_issue_create` — create an issue in the active project
- `waystation_knowledge_get/add/patch/remove` — explicitly scoped project knowledge; patch and remove require the current revision
- `waystation_knowledge_import` — import source as a pending proposal for an assigned curator and independent reviewer; use `waystation_knowledge_redispatch` if dispatch needs retrying
<!-- END WAYSTATION INTEGRATION -->
