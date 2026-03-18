# Orchestration Guide - Cursor Agent CLI

**Project:** {{PROJECT_NAME}}
**Task CLI:** `node tasks/cli.js`
**Shared Data:** `.agent/agents/` → `.shared/agents/` | `.agent/context/` → `.shared/context/`

---

## Workflow: "Work on Task X"

### Step 1 — Get task details
```bash
node tasks/cli.js get <id>
```

### Step 2 — Claim and read inference
```bash
node tasks/cli.js claim <id> --agent developer
```

### Step 3 — Spawn developer subagent

Use Cursor Agent's `/agent` or subagent spawning mechanism:
```
Read .agent/agents/developer.md and follow its instructions exactly.
Task ID: [id] | Title: [title]
Description: [full description]
Files Affected: [files_affected]
Context files to load: [from claim output]
```

After developer returns:
```bash
node tasks/cli.js artifact save [id] --type dev_report --content "[developer's full structured response]" --agent developer
```

### Step 4 — Review (conditional)

```
Read .agent/agents/reviewer.md.
Task ID: [id]
REVIEW DIMENSIONS: [reviews from claim output]
Retrieve dev report: node tasks/cli.js artifact get [id] --type dev_report
```

### Step 5 — Evaluate and complete

<!-- Include: .shared/prompts/decision-matrix.md -->

### Step 6 — Loop if needed

- **FAIL** → fix tasks → claim → developer → scoped review → evaluate
- **PASS** → report completion → suggest next task
- **PASS_WITH_WARNINGS** → report + mention follow-ups

### Circuit Breaker (max 3 iterations)

| Iteration | Action |
|-----------|--------|
| 1-2 | Normal fix loop |
| 3 | Final. If FAIL: block task |

---

## Subagent Roster

| Agent | File |
|-------|------|
| developer | `.agent/agents/developer.md` |
| reviewer | `.agent/agents/reviewer.md` |
| qa-reviewer | `.agent/agents/qa-reviewer.md` |
| security-ops | `.agent/agents/security-ops.md` |
| project-manager | `.agent/agents/project-manager.md` |
| task-manager | `.agent/agents/task-manager.md` |
| researcher | `.agent/agents/researcher.md` |
| decomposer | `.agent/agents/decomposer.md` |

---

## Session Summary

When user says **"done"** or **"wrap up"**, save to `.agent/handoffs/session-[YYYY-MM-DD].md`:
```markdown
# Session Summary — [date]

## Completed
- Task #[id]: [title] ([PASS|PASS_WITH_WARNINGS], [N] review cycles)

## Blocked
- Task #[id]: [title] (reason)

## Next Session Suggestion
- Task #[id] ([priority]) — [why this is next]
```
