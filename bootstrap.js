#!/usr/bin/env node

if (process.argv.includes('--upgrade')) {
  require('./upgrade');
  return;
}

const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function header(message) {
  log(`\n${'='.repeat(60)}`, 'cyan');
  log(message, 'bright');
  log('='.repeat(60), 'cyan');
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(`${colors.blue}${question}${colors.reset} `, resolve);
  });
}

async function gatherInputs() {
  header('AGENTIC WORKFLOW BOOTSTRAP');
  log('Setting up an orchestrated subagent workflow for AI coding agents\n', 'cyan');

  const answers = {};

  answers.projectName = await ask('1. Project name (e.g., "My SaaS App"):');
  answers.description = await ask('2. Short description (one line):');
  answers.techStack = await ask('3. Tech stack summary (e.g., "Next.js 14 + TypeScript + PostgreSQL + Tailwind CSS"):');
  answers.framework = await ask('4. Primary framework (e.g., "Next.js", "Astro", "Vue", "SvelteKit"):');
  answers.styling = await ask('5. Styling approach (e.g., "Tailwind CSS", "CSS Modules", "styled-components") or "none":');
  answers.cms = await ask('6. CMS/backend (e.g., "Strapi", "Supabase", "none"):');
  answers.hosting = await ask('7. Hosting target (e.g., "Vercel", "Cloudflare Pages", "AWS"):');
  answers.testing = await ask('8. Testing framework (e.g., "Vitest", "Jest", "Playwright") or "none":');
  answers.brandColors = await ask('9. Brand colors (comma-separated hex codes, or "skip" to fill later):');
  answers.fonts = await ask('10. Font families (comma-separated: "headings: X, body: Y", or "skip"):');

  header('SELECT AGENT STACKS');
  log('Which AI coding agents do you want to set up?', 'cyan');
  log('  [c] Claude Code (.claude/)', 'blue');
  log('  [a] Cursor Agent CLI (.agent/)', 'blue');
  log('  [g] Gemini CLI (.gemini/)', 'blue');
  log('  (e.g., "c ag" for Claude + Cursor, "all" for all three)', 'reset');

  let stackInput = await ask('Select stacks (c/a/g, comma-separated, or "all"):');
  stackInput = stackInput.toLowerCase().trim();

  if (stackInput === 'all') {
    answers.stacks = ['claude', 'cursor', 'gemini'];
  } else {
    const tokens = stackInput.split(/[,\s]+/).filter(Boolean);
    const stackMap = { c: 'claude', a: 'cursor', g: 'gemini' };
    answers.stacks = tokens
      .map(t => stackMap[t])
      .filter(Boolean);
  }

  if (answers.stacks.length === 0) {
    answers.stacks = ['claude'];
    log('No valid stacks selected — defaulting to Claude Code', 'yellow');
  }

  return answers;
}

function deriveValues(answers) {
  const derived = {};

  const cmsName = answers.cms.toLowerCase() === 'none' ? '' : answers.cms;

  const baseKeywords = 'API, form, fetch, POST, env, .env, token, auth, secret, cookie, session, input, validation, CSRF, XSS, redirect, sanitize';
  derived.SECURITY_KEYWORDS = cmsName ? `${baseKeywords}, ${cmsName}` : baseKeywords;

  derived.BRAND_COLORS = answers.brandColors.toLowerCase() === 'skip'
    ? 'TBD — fill in context/design-system.md'
    : answers.brandColors;

  derived.FONTS = answers.fonts.toLowerCase() === 'skip'
    ? 'TBD — fill in context/design-system.md'
    : answers.fonts;

  return derived;
}

function buildReplacements(answers, derived) {
  return {
    '{{PROJECT_NAME}}': answers.projectName,
    '{{PROJECT_DESCRIPTION}}': answers.description,
    '{{TECH_STACK}}': answers.techStack,
    '{{FRAMEWORK}}': answers.framework,
    '{{STYLING}}': answers.styling,
    '{{CMS}}': answers.cms,
    '{{HOSTING}}': answers.hosting,
    '{{TESTING}}': answers.testing,
    '{{BRAND_COLORS}}': derived.BRAND_COLORS,
    '{{FONTS}}': derived.FONTS,
    '{{SECURITY_KEYWORDS}}': derived.SECURITY_KEYWORDS,
  };
}

function replaceTokens(content, replacements) {
  let result = content;
  for (const [token, value] of Object.entries(replacements)) {
    result = result.split(token).join(value);
  }
  return result;
}

function processDirectory(sourceDir, targetDir, replacements, filesCreated = []) {
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const items = fs.readdirSync(sourceDir);

  for (const item of items) {
    const sourcePath = path.join(sourceDir, item);
    const targetPath = path.join(targetDir, item);
    const stat = fs.statSync(sourcePath);

    if (stat.isDirectory()) {
      processDirectory(sourcePath, targetPath, replacements, filesCreated);
    } else {
      const content = fs.readFileSync(sourcePath, 'utf8');
      const processed = replaceTokens(content, replacements);
      fs.writeFileSync(targetPath, processed, 'utf8');
      filesCreated.push(path.relative(targetDir, targetPath));
    }
  }

  return filesCreated;
}

const STACK_CONFIG = {
  claude: {
    dirs: ['agents', 'context'],
    mainFile: 'CLAUDE.md',
    orchestrationFile: 'ORCHESTRATION.md',
    handoffDir: '.claude/handoffs',
  },
  cursor: {
    dirs: ['agents', 'context'],
    mainFile: 'AGENT.md',
    orchestrationFile: 'ORCHESTRATION.md',
    handoffDir: '.agent/handoffs',
  },
  gemini: {
    dirs: ['agents', 'context'],
    mainFile: 'GEMINI.md',
    orchestrationFile: 'ORCHESTRATION.md',
    handoffDir: '.gemini/handoffs',
  },
};

async function main() {
  try {
    const answers = await gatherInputs();
    rl.close();

    const derived = deriveValues(answers);
    const replacements = buildReplacements(answers, derived);

    const scriptDir = __dirname;
    const templatesDir = path.join(scriptDir, 'templates');
    const targetDir = process.cwd();
    const sharedDir = path.join(templatesDir, '.shared');

    header('PROCESSING TEMPLATES');

    const allFilesCreated = [];

    for (const stack of answers.stacks) {
      const config = STACK_CONFIG[stack];
      log(`\n${colors.magenta}[${stack.toUpperCase()}]${colors.reset}`, 'bright');
      log(`  Stack dir: .${config.handoffDir.split('/')[0]}/`, 'cyan');

      for (const subDir of config.dirs) {
        const sourcePath = path.join(sharedDir, subDir);
        const targetPath = path.join(targetDir, `.${stack}`, subDir);

        if (fs.existsSync(sourcePath)) {
          const files = processDirectory(sourcePath, targetPath, replacements, []);
          for (const f of files) {
            allFilesCreated.push(`.${stack}/${f}`);
          }
          log(`  ✓ ${subDir}/ (${files.length} files)`, 'green');
        }
      }

      const orchSource = path.join(templatesDir, `.${stack}`, 'ORCHESTRATION.md');
      const orchTarget = path.join(targetDir, `.${stack}`, 'ORCHESTRATION.md');
      if (fs.existsSync(orchSource)) {
        const content = fs.readFileSync(orchSource, 'utf8');
        const processed = replaceTokens(content, replacements);
        fs.writeFileSync(orchTarget, processed, 'utf8');
        allFilesCreated.push(`.${stack}/ORCHESTRATION.md`);
        log(`  ✓ ORCHESTRATION.md`, 'green');
      }

      const mainSource = path.join(templatesDir, `.${stack}`, config.mainFile);
      const mainTarget = path.join(targetDir, `.${stack}`, config.mainFile);
      if (fs.existsSync(mainSource)) {
        const content = fs.readFileSync(mainSource, 'utf8');
        const processed = replaceTokens(content, replacements);
        fs.writeFileSync(mainTarget, processed, 'utf8');
        allFilesCreated.push(`.${stack}/${config.mainFile}`);
        log(`  ✓ ${config.mainFile}`, 'green');
      }

      const handoffDir = path.join(targetDir, config.handoffDir);
      if (!fs.existsSync(handoffDir)) {
        fs.mkdirSync(handoffDir, { recursive: true });
        log(`  ✓ handoffs/`, 'green');
      }
    }

    log(`\n✓ Created ${allFilesCreated.length} files total`, 'green');

    header('INSTALLING DEPENDENCIES');

    const tasksDir = path.join(targetDir, 'tasks');
    if (fs.existsSync(tasksDir)) {
      try {
        log('Running npm install in tasks/...', 'cyan');
        execSync('npm install', { cwd: tasksDir, stdio: 'inherit' });
        log('✓ Dependencies installed', 'green');
      } catch (error) {
        log('⚠ npm install failed, but continuing. Run "npm install" manually in tasks/ directory.', 'yellow');
      }
    }

    header('INITIALIZING TASK DATABASE');

    const cliPath = path.join(tasksDir, 'cli.js');
    if (fs.existsSync(cliPath)) {
      try {
        log('Running node tasks/cli.js list (triggers DB init)...', 'cyan');
        execSync('node tasks/cli.js list', { cwd: targetDir, stdio: 'pipe' });
        log('✓ Task database initialized', 'green');
      } catch (error) {
        log('⚠ Database initialization failed, but continuing. Run "node tasks/cli.js list" manually.', 'yellow');
      }
    }

    const migratePath = path.join(tasksDir, 'migrate-v4-artifacts.js');
    if (fs.existsSync(migratePath)) {
      try {
        log('Running v4 migration...', 'cyan');
        execSync('node tasks/migrate-v4-artifacts.js', { cwd: targetDir, stdio: 'pipe' });
        log('✓ V4 migration complete', 'green');
      } catch (error) {
        log('⚠ V4 migration failed. Run manually: node tasks/migrate-v4-artifacts.js', 'yellow');
      }
    }

    try {
      log('Generating context digest...', 'cyan');
      execSync('node tasks/cli.js context-digest', { cwd: targetDir, stdio: 'pipe' });
      log('✓ Context digest generated', 'green');
    } catch (error) {
      log('⚠ Digest generation skipped (fill in context files first)', 'yellow');
    }

    header('SETUP COMPLETE!');

    log('\n📋 NEXT STEPS:\n', 'bright');

    const stackList = answers.stacks.map(s => `.${s}/`).join(', ');
    log(`Installed stacks: ${stackList}`, 'cyan');

    for (const stack of answers.stacks) {
      const config = STACK_CONFIG[stack];
      log(`\n${colors.magenta}[${stack.toUpperCase()}]${colors.reset}`, 'bright');
      log(`  1. Fill in context files:`);
      log(`     - .${stack}/context/project-overview.md`);
      log(`     - .${stack}/context/design-system.md`);
      log(`     - .${stack}/context/requirements-summary.md`);
      log(`  2. Start: cd your-project && ${stack === 'claude' ? 'claude' : stack === 'cursor' ? 'cursor agent' : 'gemini'}`);
    }

    log('\n  3. Create your first task:', 'cyan');
    log('     node tasks/cli.js add --title "Your first task" --priority HIGH --description "..." --category Development\n');

    log('  4. Start working:', 'cyan');
    log('     Tell your agent: "work on task 1"\n');

    log('📚 Read .claude/ORCHESTRATION.md (or .agent/, .gemini/) for full workflow details', 'blue');
    log('🤖 Your orchestrator + subagent workflow is ready!\n', 'green');

  } catch (error) {
    log(`\n❌ ERROR: ${error.message}`, 'yellow');
    process.exit(1);
  }
}

main();
