# Decision Matrix Snippet

Used by orchestrator and task-manager for evaluating reviews.

## Signal Classification

| Signal in Report | Classification |
|-----------------|----------------|
| "CRITICAL", "FAIL", "Must Fix" | **FAIL** |
| "PASS WITH WARNINGS", "Should Fix" | **WARNINGS** |
| "PASS", "SECURE", "MEETS REQUIREMENTS" | **PASS** |

## Outcome Actions

| Outcome | Action |
|---------|--------|
| Any FAIL | Create fix tasks: `node tasks/cli.js add --title "Fix: [issue]" --priority HIGH --description "[details]" --category Development --parent-task [id] --iteration [N]` |
| All PASS | Complete: `node tasks/cli.js complete <id> --summary "[summary]"` |
| PASS + WARNINGS | Complete + create follow-ups: `node tasks/cli.js add --title "Follow-up: [warning]" --priority LOW ...` |

## Circuit Breaker (max 3 iterations)

| Iteration | Action |
|-----------|--------|
| 1-2 | Normal: fix developer → scoped review → evaluate |
| 3 | Final attempt. If review still FAILs → block task |

## Block Action
```bash
node tasks/cli.js block [id] --reason "Failed review 3x: [summary]"
```
