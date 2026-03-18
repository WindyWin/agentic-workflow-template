# Agentic Workflow Template — Multi-Agent Edition

A production-ready scaffold that sets up an orchestrated subagent workflow for **Claude Code, Cursor Agent CLI, and Gemini CLI**. Instead of a single agent doing everything poorly, this system splits work across specialized subagents, tracks all work in a SQLite task database, automates code review, and loops until quality gates pass.

---

## What This Is

This template bootstraps a complete multi-agent workflow system:

- **Splits work across specialized subagents** — developer, QA reviewer, security reviewer, project manager reviewer, task manager, and researcher roles
- **Supports multiple AI coding agents** — Claude Code, Cursor Agent CLI, Gemini CLI (choose one or all)
- **Tracks all work in a SQLite task database** — with a full-featured CLI for task management
- **Automates code review** — with configurable review dimensions (QA, security, requirements alignment)
- **Auto-infers model selection** — haiku for simple fixes, sonnet for standard work, opus for complex architecture
- **Loops on review failures** — automatically spawns fix tasks and re-reviews until all quality gates pass
- **Supports parallel execution** — work on multiple tasks simultaneously with session isolation

**Result:** Higher quality code, better separation of concerns, full audit trail, and the ability to work on multiple tasks in parallel.

---

## Supported Agent Stacks

| Stack | Directory | CLI |
|-------|----------|-----|
| **Claude Code** | `.claude/` | `claude` |
| **Cursor Agent CLI** | `.agent/` | `cursor agent` |
| **Gemini CLI** | `.gemini/` | `gemini` |

All three stacks share the same agent definitions and context files (`.shared/`) — defined once, reused everywhere.

---

## Project Structure

```
your-project/
├── .shared/                    # Shared data — used by ALL stacks
│   ├── agents/                 # Agent definitions (developer, reviewer, etc.)
│   │   ├── developer.md
│   │   ├── reviewer.md
│   │   ├── qa-reviewer.md
│   │   ├── security-ops.md
│   │   ├── project-manager.md
│   │   ├── task-manager.md
│   │   ├── researcher.md
│   │   └── decomposer.md
│   ├── context/               # Project context files
│   │   ├── project-overview.md
│   │   ├── design-system.md
│   │   └── requirements-summary.md
│   └── prompts/               # Reusable prompt snippets
│       ├── review-checklist.md
│       ├── test-checklist.md
│       └── decision-matrix.md
│
├── .claude/                   # Claude Code stack (if selected)
│   ├── CLAUDE.md              # Main orchestrator instructions
│   ├── ORCHESTRATION.md       # Workflow guide
│   ├── agents/               # Symlinks/references → .shared/agents/
│   ├── context/              # Symlinks/references → .shared/context/
│   └── handoffs/            # Session summaries
│
├── .agent/                    # Cursor Agent CLI stack (if selected)
│   ├── AGENT.md              # Main orchestrator instructions
│   ├── ORCHESTRATION.md      # Workflow guide
│   ├── agents/
│   ├── context/
│   └── handoffs/
│
├── .gemini/                   # Gemini CLI stack (if selected)
│   ├── GEMINI.md             # Main orchestrator instructions
│   ├── ORCHESTRATION.md      # Workflow guide
│   ├── agents/
│   ├── context/
│   └── handoffs/
│
├── tasks/
│   ├── cli.js                # Task management CLI
│   ├── db.js                 # SQLite database interface
│   ├── package.json
│   └── tasks.db              # SQLite database (auto-created)
│
├── CLAUDE.md                 # Root orchestrator (Claude Code)
└── .gitignore
```

---

## Quick Start

### 1. Bootstrap Your Project

In your project directory, run:

```bash
npx agentic-workflow
```

Or if you've cloned this repo locally:

```bash
node /path/to/agentic-workflow-template/bootstrap.js
```

The bootstrap will:
- Ask project details (name, tech stack, etc.)
- Ask which agent stacks to set up (`c` = Claude, `a` = Cursor, `g` = Gemini, or `all`)
- Generate all workflow files with your project-specific values
- Install task CLI dependencies
- Initialize the SQLite task database

### 2. Fill In Context Files

For each selected stack, fill in context files:

- `**/context/project-overview.md` — High-level project goals, target users, success criteria
- `**/context/design-system.md` — Brand colors, typography, spacing, component guidelines
- `**/context/requirements-summary.md` — Key features, acceptance criteria, constraints

### 3. Create Your First Task

```bash
node tasks/cli.js add \
  --title "Build landing page hero section" \
  --priority HIGH \
  --description "Implement hero with headline, CTA button, and background image" \
  --category Development \
  --files-affected "src/components/Hero.tsx, src/pages/index.tsx"
```

### 4. Start Working

**Claude Code:**
```bash
claude
# Tell Claude: "work on task 1"
```

**Cursor Agent CLI:**
```bash
cursor agent
# Tell Cursor: "work on task 1"
```

**Gemini CLI:**
```bash
gemini
# Tell Gemini: "work on task 1"
```

---

## How It Works

### The 6-Step Workflow

When you say **"work on task 1"**, the orchestrator executes this loop:

| Step | Who | What |
|------|-----|------|
| **1. GET** | Orchestrator | Run `node tasks/cli.js get <id>` to fetch task details |
| **2. CLAIM** | Orchestrator | Run `node tasks/cli.js claim <id>` — auto-infers model, reviews, context |
| **3. DEVELOP** | Developer subagent | Reads `.claude/agents/developer.md`, implements the task, returns report |
| **4. REVIEW** | 3 reviewer subagents (parallel) | QA + Security + PM reviewers — each reads their `.md` file, reviews code |
| **5. EVALUATE** | Task-manager subagent | Reads all 3 review reports, applies decision matrix, updates DB |
| **6. LOOP** | Orchestrator | If FAIL → create fix tasks → repeat Steps 3-5 until PASS |

**Key principles:**
- The **orchestrator** coordinates workflow but NEVER writes code or reviews
- **All implementation and review work is done by subagents**
- Each subagent operates in an **isolated context** with its own instructions
- The **task-manager subagent** manages the database and makes PASS/FAIL decisions
- The system **loops automatically** on failures until quality gates pass

### Agent Specialization

| Agent | Role |
|-------|------|
| **Developer** | Reads context, implements tasks, runs tests, reports results |
| **QA Reviewer** | Reviews code quality, tests, accessibility, performance |
| **Security Ops** | Reviews API safety, input validation, auth, secret handling |
| **Project Manager** | Reviews requirements alignment, UX, completeness |
| **Task Manager** | Evaluates reviews, updates DB, creates fix/follow-up tasks |
| **Researcher** | Performs technical research before complex tasks |
| **Decomposer** | Breaks down goals into actionable tasks |

---

## Task CLI Reference

```bash
# Core workflow
node tasks/cli.js get <id>                               # Task details
node tasks/cli.js claim <id> --agent developer           # Claim (auto-infers model/reviews)
node tasks/cli.js complete <id> --summary "..."           # Complete task
node tasks/cli.js add --title "..." --priority HIGH --description "..." --category Development

# Query
node tasks/cli.js list --status ready                    # Available tasks
node tasks/cli.js next                                    # Suggested next task
node tasks/cli.js stats                                   # Progress overview

# Artifacts (cross-agent report storage)
node tasks/cli.js artifact save <id> --type dev_report --content "..." --agent developer
node tasks/cli.js artifact get <id> --type dev_report
node tasks/cli.js artifact list <id>

# Sessions
node tasks/cli.js suggest-batch --sessions 3             # Plan parallel work

# Utilities
node tasks/cli.js context-digest                          # Regenerate context digest
node tasks/cli.js review-feedback stats                    # Review effectiveness data
```

---

## Why Share Data Across Stacks?

All agent definitions live in `.shared/agents/` and are copied to each selected stack's directory during bootstrap. This means:

- **One place to edit** — update an agent definition once, it applies to all stacks
- **Consistent quality gates** — QA, Security, and PM reviews are identical regardless of which CLI you use
- **Less maintenance** — no duplicating checklists and prompts across `.claude/`, `.agent/`, `.gemini/`

---

## License

MIT — Use this template for any project (personal or commercial).
