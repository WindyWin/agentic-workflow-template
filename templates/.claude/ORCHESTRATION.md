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

The CLI auto-infers and outputs model, reviews, and context files. Use these values for spawning subagents.

### Step 3 — Spawn developer subagent

Use Cursor Agent's `/agent` or subagent spawning:
```
Read .agent/agents/developer.md and follow its instructions exactly.
Task ID: [id] | Title: [title]
Description: [full description]
Files Affected: [files_affected]
Context files to load: [from claim output]
```

After developer returns, save the report:
```bash
node tasks/cli.js artifact save [id] --type dev_report --content "[developer's full structured response]" --agent developer
```

### Step 4 — Review (conditional)

Check `reviews` value from the claim output.

**Standard review:**
```
Read .agent/agents/reviewer.md.
Task ID: [id]
REVIEW DIMENSIONS: [reviews from claim output]
Retrieve dev report: node tasks/cli.js artifact get [id] --type dev_report
```

After reviewer returns, save the report:
```bash
node tasks/cli.js artifact save [id] --type review_report --content "[reviewer's report]" --agent reviewer
```

### Step 5 — Evaluate and complete

<!-- Include: .shared/prompts/decision-matrix.md -->

| Outcome | Action |
|---------|--------|
| Any FAIL | Create fix tasks |
| All PASS | Complete |
| PASS + WARNINGS | Complete + create follow-ups |

### Step 6 — Loop if needed

- **FAIL** → fix tasks created → claim → developer → scoped review → evaluate
- **PASS** → report completion → suggest next task
- **PASS_WITH_WARNINGS** → report completion + mention follow-ups

### Circuit Breaker (max 3 iterations)

| Iteration | Action |
|-----------|--------|
| 1-2 | Normal fix loop |
| 3 | Final attempt. If still FAIL: block task |

---

## Parallel Task Execution

When user requests multiple tasks (e.g., "work on task 7 and 8"):

```
Step 1-2:  Get + Claim task 7  |  Get + Claim task 8        (parallel)
Step 3:    Developer - Task 7  |  Developer - Task 8        (parallel)
Step 4:    Reviewer - Task 7   |  Reviewer - Task 8         (parallel)
Step 5:    Evaluate both
Step 6:    Handle independently
```

Rules:
1. Same step across all tasks → parallel tool calls
2. Wait for ALL tasks to complete a step before advancing
3. Loop independently on failures

---

## Subagent Roster

All subagents read their role file from `.agent/agents/`.

| Agent | File | When |
|-------|------|------|
| developer | `.agent/agents/developer.md` | Step 3 |
| reviewer | `.agent/agents/reviewer.md` | Step 4 |
| qa-reviewer | `.agent/agents/qa-reviewer.md` | Step 4 (3-agent mode) |
| security-ops | `.agent/agents/security-ops.md` | Step 4 (3-agent mode) |
| project-manager | `.agent/agents/project-manager.md` | Step 4 (3-agent mode) |
| task-manager | `.agent/agents/task-manager.md` | On demand |
| researcher | `.agent/agents/researcher.md` | On demand |
| decomposer | `.agent/agents/decomposer.md` | On "decompose" |

---

## Session Summary

When user says **"done"** or **"wrap up"**:

```markdown
# Session Summary — [date]

## Completed
- Task #[id]: [title] ([PASS|PASS_WITH_WARNINGS], [N] review cycles)

## Blocked
- Task #[id]: [title] (reason)

## Next Session Suggestion
- Task #[id] ([priority]) — [why this is next]
```

Save to: `.agent/handoffs/session-[YYYY-MM-DD].md`
