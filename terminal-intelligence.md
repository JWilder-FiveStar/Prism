# Terminal Intelligence Reference

The terminal in Prism is an intelligent layer on top of xterm.js, not just a dumb PTY renderer. This doc covers all the smart features.

## 1. Command Resolution Engine

### Startup Scan

On workspace open, the resolver scans the project root to detect the environment:

```typescript
interface ProjectContext {
  packageManager: 'npm' | 'yarn' | 'pnpm' | 'cargo' | 'go' | 'pip' | 'poetry' | 'bundler' | 'composer' | 'make' | null;
  framework: string | null;        // "vite", "next", "django", "rails", etc.
  scripts: Map<string, ScriptInfo>; // parsed from package.json, Makefile, etc.
  devServerCmd: string | null;      // resolved dev server command
  testCmd: string | null;           // resolved test command
  buildCmd: string | null;          // resolved build command
}

interface ScriptInfo {
  name: string;         // "dev", "test", "build"
  command: string;      // "vite", "vitest", "tsc && vite build"
  runWith: string;      // "npm run dev", "cargo test"
  category: ScriptCategory;
  description: string;  // human-readable
}

type ScriptCategory = 'dev-server' | 'test' | 'build' | 'lint' | 'format' | 'deploy' | 'typecheck' | 'clean' | 'docker' | 'db' | 'other';
```

### Detection Files

| File | Detected As |
|------|------------|
| `package.json` + `package-lock.json` | npm |
| `package.json` + `yarn.lock` | Yarn |
| `package.json` + `pnpm-lock.yaml` | pnpm |
| `Cargo.toml` | Cargo (Rust) |
| `go.mod` | Go modules |
| `requirements.txt` / `pyproject.toml` | pip / Poetry |
| `Pipfile` | pipenv |
| `Gemfile` | Bundler (Ruby) |
| `composer.json` | Composer (PHP) |
| `Makefile` | Make |
| `Dockerfile` / `docker-compose.yml` | Docker |

### Framework Detection (Node.js)

Check `dependencies` and `devDependencies` in `package.json`:

| Dependency | Framework | Dev Server |
|-----------|-----------|-----------|
| `vite` | Vite | `npx vite` |
| `next` | Next.js | `npx next dev` |
| `@remix-run/dev` | Remix | `npx remix dev` |
| `astro` | Astro | `npx astro dev` |
| `@sveltejs/kit` | SvelteKit | via `dev` script |
| `nuxt` | Nuxt | `npx nuxi dev` |
| `webpack-dev-server` | Webpack | via `start`/`dev` script |

### Natural Language Alias Map

These aliases map human phrases to script categories:

```typescript
const ALIASES: Record<string, ScriptCategory[]> = {
  // Dev server
  'start dev server': ['dev-server'],
  'start dev': ['dev-server'],
  'dev server': ['dev-server'],
  'serve': ['dev-server'],
  'start': ['dev-server'],
  'run dev': ['dev-server'],

  // Testing
  'run tests': ['test'],
  'test': ['test'],
  'run test suite': ['test'],

  // Build
  'build': ['build'],
  'compile': ['build'],
  'build for production': ['build'],

  // Lint
  'lint': ['lint'],
  'check code': ['lint'],
  'lint fix': ['lint'],

  // Format
  'format': ['format'],
  'format code': ['format'],
  'prettier': ['format'],
  'fmt': ['format'],

  // Typecheck
  'type check': ['typecheck'],
  'typecheck': ['typecheck'],
  'check types': ['typecheck'],

  // Deploy
  'deploy': ['deploy'],
  'publish': ['deploy'],
  'release': ['deploy'],

  // Clean
  'clean': ['clean'],
  'reset': ['clean'],
  'nuke': ['clean'],

  // Docker
  'docker up': ['docker'],
  'docker down': ['docker'],
  'compose up': ['docker'],

  // Database
  'migrate': ['db'],
  'seed': ['db'],
  'db migrate': ['db'],
};
```

### Resolution Flow

```
User types input
    │
    ├─ Is it a valid shell command? (check $PATH)
    │   └─ YES → execute normally, no interception
    │
    ├─ Does it exactly match a script name? ("dev", "test")
    │   └─ YES → suggest "<pm> run <script>" with "exact" confidence
    │
    ├─ Does it match an alias? ("start dev server")
    │   └─ YES → find script in matching category → suggest with "high" confidence
    │
    ├─ Fuzzy match against script names?
    │   └─ YES → suggest with "fuzzy" confidence
    │
    └─ NO MATCH → pass through to shell (let bash handle the error)
```

### Resolution UI

When a command resolves, show a banner ABOVE the prompt line:

```
  ╭──────────────────────────────────────────╮
  │  → npm run dev                           │
  │    Resolved from package.json scripts    │
  │    Enter to run · Esc to cancel          │
  ╰──────────────────────────────────────────╯
```

- Background: `--bg-surface`
- Border: `--accent` at 20% opacity
- Arrow: `--accent` color
- Source text: `--text-ghost`
- Hint text: `--text-ghost`

## 2. Claude Code Autocomplete

### CLI Flag Registry

Complete registry of Claude Code CLI flags, grouped by category:

```typescript
interface FlagDef {
  flag: string;
  short?: string;
  description: string;
  category: FlagCategory;
  args?: string;         // "<model>", "<path>", "<json>"
  warning?: string;      // shown in tooltip for dangerous flags
}

type FlagCategory = 'session' | 'prompt' | 'model' | 'workspace' | 'permissions' | 'agents' | 'output';

const CLI_FLAGS: FlagDef[] = [
  // Session Management
  { flag: '--continue', short: '-c', description: 'Resume most recent session', category: 'session' },
  { flag: '--resume', short: '-r', description: 'Resume session by ID or name', category: 'session', args: '<session>' },
  { flag: '--from-pr', description: 'Resume PR-linked session', category: 'session' },

  // Prompt & System
  { flag: '--print', short: '-p', description: 'One-shot query (no interactive session)', category: 'prompt' },
  { flag: '--system-prompt', description: 'Replace default system prompt', category: 'prompt', args: '<text>' },
  { flag: '--system-prompt-file', description: 'System prompt from file', category: 'prompt', args: '<path>' },
  { flag: '--append-system-prompt', description: 'Add to default system prompt', category: 'prompt', args: '<text>' },

  // Model & Behavior
  { flag: '--model', description: 'Set model (opus, sonnet)', category: 'model', args: '<model>' },
  { flag: '--effort', description: 'Thinking effort level', category: 'model', args: 'low|medium|high|max' },
  { flag: '--max-turns', description: 'Limit agent iterations', category: 'model', args: '<n>' },
  { flag: '--verbose', description: 'Show debug logging', category: 'model' },

  // Workspace
  { flag: '--worktree', short: '-w', description: 'Run in isolated git worktree', category: 'workspace' },
  { flag: '--add-dir', description: 'Add directory to context', category: 'workspace', args: '<path>' },

  // Permissions
  { flag: '--dangerously-skip-permissions', description: 'Skip all permission prompts', category: 'permissions',
    warning: 'Claude will read, write, and execute without asking. Use only in trusted environments or CI/CD.' },
  { flag: '--allowedTools', description: 'Restrict available tools', category: 'permissions', args: '<tool,...>' },

  // Agents
  { flag: '--agents', description: 'Define sub-agent team', category: 'agents', args: '<json>' },

  // Output
  { flag: '--output-format', description: 'Output format for -p mode', category: 'output', args: 'text|json|stream-json' },
];
```

### Slash Command Registry

```typescript
interface SlashCommandDef {
  command: string;
  description: string;
  category: SlashCategory;
  args?: string;
}

type SlashCategory = 'session' | 'navigation' | 'workflow' | 'tools' | 'skills';

const SLASH_COMMANDS: SlashCommandDef[] = [
  // Session
  { command: '/compact', description: 'Compress conversation', category: 'session', args: '[focus area]' },
  { command: '/clear', description: 'Reset conversation', category: 'session' },
  { command: '/resume', description: 'Resume previous session', category: 'session', args: '[name]' },
  { command: '/fork', description: 'Branch conversation', category: 'session' },
  { command: '/rename', description: 'Name this session', category: 'session', args: '[name]' },

  // Navigation
  { command: '/model', description: 'Switch model', category: 'navigation', args: '[model]' },
  { command: '/cost', description: 'Show token usage and cost', category: 'navigation' },
  { command: '/effort', description: 'Set thinking effort', category: 'navigation', args: '[level]' },
  { command: '/fast', description: 'Toggle fast mode', category: 'navigation' },

  // Workflow
  { command: '/plan', description: 'Read-only planning mode', category: 'workflow' },
  { command: '/diff', description: 'Review pending changes', category: 'workflow' },
  { command: '/btw', description: 'Side question without context switch', category: 'workflow', args: '[question]' },
  { command: '/insights', description: 'Generate usage report', category: 'workflow' },
  { command: '/debug', description: 'Troubleshoot current session', category: 'workflow' },

  // Tools
  { command: '/init', description: 'Generate CLAUDE.md', category: 'tools' },
  { command: '/mcp', description: 'Manage MCP servers', category: 'tools' },
  { command: '/agents', description: 'Manage sub-agents', category: 'tools' },
  { command: '/help', description: 'Show all commands', category: 'tools' },
];
```

### Autocomplete Trigger Logic

```
User types in terminal
    │
    ├─ Input starts with "claude " and cursor follows "-" or "--"
    │   └─ Show CLI flag autocomplete overlay
    │   └─ Filter as user types
    │   └─ Tab to complete, Enter to accept and run
    │
    ├─ Inside Claude session and input starts with "/"
    │   └─ Show slash command picker
    │   └─ Include project skills from .claude/skills/
    │   └─ Tab/Enter to select
    │
    └─ Neither trigger → no overlay
```

## 3. Error Recovery

### stderr Pattern Matching

Parse terminal output for common error patterns and suggest fixes:

```typescript
interface ErrorPattern {
  pattern: RegExp;
  category: string;
  suggest: (match: RegExpMatchArray, ctx: ProjectContext) => Suggestion[];
}

const ERROR_PATTERNS: ErrorPattern[] = [
  // Missing dependency
  {
    pattern: /Cannot find module ['"](.+?)['"]/,
    category: 'missing-dep',
    suggest: (m, ctx) => [
      { cmd: `${ctx.packageManager} install`, label: 'Install all dependencies' },
      { cmd: `${ctx.packageManager} install ${m[1]}`, label: `Install ${m[1]}` },
    ],
  },

  // Port in use
  {
    pattern: /(?:EADDRINUSE|Port (\d+) is already in use)/,
    category: 'port-conflict',
    suggest: (m) => {
      const port = m[1] || '3000';
      return [
        { cmd: `kill -9 $(lsof -ti:${port})`, label: `Kill process on port ${port}` },
        { cmd: `PORT=${parseInt(port) + 1} npm run dev`, label: `Use port ${parseInt(port) + 1} instead` },
      ];
    },
  },

  // Git push rejected
  {
    pattern: /failed to push some refs/,
    category: 'git-push',
    suggest: () => [
      { cmd: 'git pull --rebase && git push', label: 'Pull and rebase, then push' },
      { cmd: 'git push --force-with-lease', label: 'Force push (safe)' },
    ],
  },

  // Permission denied
  {
    pattern: /permission denied/i,
    category: 'permissions',
    suggest: (_, ctx) => [
      { cmd: `sudo ${ctx.packageManager} install`, label: 'Retry with sudo' },
      { cmd: 'chmod +x ./script.sh', label: 'Make script executable' },
    ],
  },

  // Claude not authenticated
  {
    pattern: /Not authenticated|Please log in/i,
    category: 'claude-auth',
    suggest: () => [
      { cmd: 'claude login', label: 'Log in to Claude Code' },
    ],
  },

  // TypeScript errors
  {
    pattern: /error TS(\d+):/,
    category: 'typescript',
    suggest: () => [
      { cmd: 'npx tsc --noEmit', label: 'Run full type check' },
    ],
  },
];
```

## 4. Suggestions Bar

The bottom bar shows contextual quick-action pills. Content is determined by a priority system:

```typescript
function computeSuggestions(ctx: ProjectContext, state: AppState): Suggestion[] {
  const suggestions: Suggestion[] = [];

  // Claude state
  if (state.claude.paused) {
    suggestions.push({ cmd: 'claude -c', label: 'Resume Claude', priority: 10 });
  } else if (!state.claude.active) {
    suggestions.push({ cmd: 'claude', label: 'Start Claude', priority: 8 });
  }

  // Git state
  if (state.git.hasUnstagedChanges) {
    suggestions.push({ cmd: 'git add -A', label: 'Stage all', priority: 6 });
  }
  if (state.git.hasStagedChanges) {
    suggestions.push({ cmd: 'git commit', label: 'Commit', priority: 7 });
  }
  if (state.git.ahead > 0) {
    suggestions.push({ cmd: 'git push', label: `Push (${state.git.ahead} ahead)`, priority: 5 });
  }

  // Dev server
  if (!state.devServer.running && ctx.devServerCmd) {
    suggestions.push({ cmd: ctx.devServerCmd, label: 'Start dev server', priority: 4 });
  }

  // Project scripts
  if (ctx.scripts.has('test')) {
    suggestions.push({ cmd: ctx.scripts.get('test')!.runWith, label: 'Run tests', priority: 2 });
  }

  // Sort by priority (highest first), take top 4-5
  return suggestions.sort((a, b) => b.priority - a.priority).slice(0, 5);
}
```

## 5. Sub-Agent Visualization

When Claude Code spawns a sub-agent, Prism detects it by parsing terminal output for agent lifecycle markers. Each agent gets:

- Its own terminal pane (split horizontally from parent)
- A colored accent border (top or left edge, 2px, using `--info` for reviewers, `--success` for builders, `--warning` for debuggers, `--accent` for general)
- A header showing: name, model, available tools
- Independent scroll position
- Collapse to summary badge when complete

### Agent Detection

Claude Code outputs structured markers when managing agents. Prism watches for these patterns in the terminal data stream to detect agent lifecycle events:

- Agent spawn → split terminal, create new pane
- Agent output → route to correct pane
- Agent complete → collapse pane, show summary
- Agent error → highlight pane border with `--error`

### Layout Rules

- Max 3 agent panes visible at once (parent + 2 agents)
- Additional agents queue with a "+N more" badge
- Click badge to cycle through agent panes
- Parent pane always stays visible (minimum 40% width)
- Agent panes divide remaining space equally
