# Prism Architecture Reference

## Project Structure

```
prism/
├── electron/
│   ├── main.ts                    # Main process entry
│   ├── preload.ts                 # Context bridge (typed IPC API)
│   ├── services/
│   │   ├── terminal.ts            # node-pty session manager
│   │   ├── command-resolver.ts    # Natural language → shell command engine
│   │   ├── autocomplete.ts        # Claude Code flag/command registry
│   │   ├── watcher.ts             # chokidar file system watcher
│   │   ├── git.ts                 # simple-git wrapper
│   │   ├── github.ts              # OAuth device flow, multi-account
│   │   ├── workspace.ts           # Workspace state, context switching
│   │   └── browser.ts             # BrowserView manager, hot reload
│   └── ipc/
│       ├── channels.ts            # Typed channel name constants
│       └── handlers.ts            # IPC handler registration
├── src/
│   ├── App.tsx                    # Root component, layout orchestrator
│   ├── main.tsx                   # React entry point
│   ├── stores/
│   │   ├── terminalStore.ts       # Terminal sessions, Claude state
│   │   ├── editorStore.ts         # Open tabs, active file, dirty state
│   │   ├── browserStore.ts        # Preview URLs, reload state
│   │   ├── workspaceStore.ts      # Active workspace, GitHub accounts
│   │   ├── gitStore.ts            # Branch, status, staged files
│   │   ├── layoutStore.ts         # Panel visibility, split ratios
│   │   ├── themeStore.ts          # Dark/light mode toggle
│   │   └── commandPaletteStore.ts # Open state, search query, results
│   ├── components/
│   │   ├── TitleBar/
│   │   │   ├── TitleBar.tsx       # Drag region, nav, workspace switcher
│   │   │   ├── WorkspaceSwitcher.tsx # Dropdown with account grouping
│   │   │   └── TrafficLights.tsx  # macOS window controls
│   │   ├── Sidebar/
│   │   │   ├── Sidebar.tsx        # Icon rail + expanded panel
│   │   │   ├── FileExplorer.tsx   # Tree view with drag-drop
│   │   │   ├── Search.tsx         # Project-wide search
│   │   │   ├── SourceControl.tsx  # Git staging, diff, commit
│   │   │   ├── Workspaces.tsx     # Account switcher, repo browser
│   │   │   └── ClaudePanel.tsx    # Session history, pinned convos
│   │   ├── Editor/
│   │   │   ├── EditorPanel.tsx    # Monaco wrapper
│   │   │   ├── EditorTabs.tsx     # Tab bar with close, dirty indicator
│   │   │   ├── EditorTheme.ts    # Monaco theme from design tokens
│   │   │   └── Breadcrumbs.tsx    # File path breadcrumb navigation
│   │   ├── Terminal/
│   │   │   ├── TerminalPanel.tsx  # xterm.js wrapper
│   │   │   ├── TerminalTabs.tsx   # Terminal tab management
│   │   │   ├── AutocompleteOverlay.tsx  # Rich completion popup
│   │   │   ├── CommandBanner.tsx  # Resolution confirmation banner
│   │   │   ├── SuggestionsBar.tsx # Context-aware quick actions
│   │   │   ├── ErrorSuggestion.tsx # stderr-based fix suggestions
│   │   │   └── AgentSplitView.tsx # Sub-agent pane management
│   │   ├── Browser/
│   │   │   ├── BrowserPanel.tsx   # Webview wrapper
│   │   │   ├── BrowserBar.tsx     # Address bar, nav controls
│   │   │   └── DevTools.tsx       # Embedded DevTools toggle
│   │   ├── CommandPalette/
│   │   │   ├── CommandPalette.tsx # Modal overlay
│   │   │   ├── CommandList.tsx    # Grouped command results
│   │   │   └── FileSearch.tsx     # Fuzzy file search
│   │   ├── StatusBar/
│   │   │   ├── StatusBar.tsx      # Bottom info bar
│   │   │   ├── ClaudeStatus.tsx   # AI activity indicator
│   │   │   ├── GitBranch.tsx      # Branch display + click to switch
│   │   │   └── AgentStatus.tsx    # Active sub-agent indicators
│   │   ├── Layout/
│   │   │   ├── PanelManager.tsx   # Progressive reveal orchestrator
│   │   │   ├── SplitView.tsx      # Resizable split container
│   │   │   └── PanelTransition.tsx # Animated panel enter/exit
│   │   └── shared/
│   │       ├── Toast.tsx          # Notification toasts
│   │       ├── Tooltip.tsx        # Hover tooltips
│   │       ├── Modal.tsx          # Base modal
│   │       └── Badge.tsx          # Status badges
│   ├── themes/
│   │   ├── tokens.css             # CSS custom properties (both themes)
│   │   ├── monaco-dark.ts         # Monaco theme for dark mode
│   │   └── monaco-light.ts        # Monaco theme for light mode
│   ├── hooks/
│   │   ├── useShortcuts.ts        # Centralized keyboard shortcut registration
│   │   ├── useIPC.ts              # IPC listener hook with cleanup
│   │   ├── useTheme.ts            # Theme toggle hook
│   │   └── useResize.ts           # Panel resize hook
│   └── lib/
│       ├── ipc.ts                 # Typed window.prism access
│       └── utils.ts               # Shared utilities
├── package.json
├── electron-vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── tsconfig.node.json
```

## Process Model

```
┌───────────────────────────────────────────────────────┐
│ Main Process (Node.js)                                │
│                                                       │
│  ┌─ Terminal Manager ─────────────────────────────┐   │
│  │  node-pty spawns shell processes               │   │
│  │  Each terminal session = one PTY               │   │
│  │  Claude Code = just a process in a PTY         │   │
│  │  Sub-agents = additional PTY processes          │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
│  ┌─ File Watcher ─────────────────────────────────┐   │
│  │  chokidar watches workspace directory          │   │
│  │  'add' event → notify renderer → open tab      │   │
│  │  'change' event → notify renderer → refresh    │   │
│  │  Debounced at 100ms to avoid rapid-fire events │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
│  ┌─ Command Resolver ─────────────────────────────┐   │
│  │  Scans workspace on open for package manager   │   │
│  │  Parses package.json / Cargo.toml / go.mod     │   │
│  │  Maintains semantic alias map                  │   │
│  │  Resolver called from renderer before exec     │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
│  ┌─ Git Service ──────────────────────────────────┐   │
│  │  simple-git instance per workspace             │   │
│  │  Polls status every 2s when window focused     │   │
│  │  Exposes: status, stage, commit, branch, diff  │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
│  ┌─ GitHub Auth ──────────────────────────────────┐   │
│  │  OAuth device flow per account                 │   │
│  │  Tokens stored in system keychain (keytar)     │   │
│  │  Multiple accounts with color-coded indicators │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
│  ┌─ BrowserView Manager ──────────────────────────┐   │
│  │  One BrowserView per preview tab               │   │
│  │  Isolated from main renderer (security)        │   │
│  │  Hot reload via file watcher integration       │   │
│  └────────────────────────────────────────────────┘   │
│                                                       │
├─── contextBridge (preload.ts) ────────────────────────┤
│                                                       │
│ Renderer Process (React)                              │
│  Zustand stores ← IPC events                         │
│  Components render from stores                       │
│  User actions → IPC invoke → main process            │
└───────────────────────────────────────────────────────┘
```

## IPC Channel Registry

All channels are defined as typed constants. Channel naming convention: `{subsystem}:{action}`.

```typescript
// electron/ipc/channels.ts
export const CHANNELS = {
  // Terminal
  'terminal:create':    { invoke: true,  args: [TerminalOpts],         returns: string },
  'terminal:write':     { invoke: false, args: [string, string] },
  'terminal:data':      { invoke: false, direction: 'main→renderer' },
  'terminal:resize':    { invoke: false, args: [string, number, number] },
  'terminal:close':     { invoke: false, args: [string] },

  // Files
  'files:open':         { invoke: true,  args: [string],               returns: FileContent },
  'files:created':      { invoke: false, direction: 'main→renderer' },
  'files:changed':      { invoke: false, direction: 'main→renderer' },
  'files:save':         { invoke: true,  args: [string, string],       returns: void },

  // Command Resolution
  'resolve:command':    { invoke: true,  args: [string],               returns: ResolvedCommand | null },
  'resolve:suggestions':{ invoke: true,  args: [],                     returns: CommandSuggestion[] },

  // Git
  'git:status':         { invoke: true,  args: [],                     returns: GitStatus },
  'git:stage':          { invoke: true,  args: [string[]],             returns: void },
  'git:unstage':        { invoke: true,  args: [string[]],             returns: void },
  'git:commit':         { invoke: true,  args: [string],               returns: void },
  'git:branch':         { invoke: true,  args: [],                     returns: BranchInfo },
  'git:checkout':       { invoke: true,  args: [string],               returns: void },
  'git:push':           { invoke: true,  args: [],                     returns: void },
  'git:pull':           { invoke: true,  args: [],                     returns: void },

  // Workspace
  'workspace:list':     { invoke: true,  args: [],                     returns: Workspace[] },
  'workspace:switch':   { invoke: true,  args: [string],               returns: void },
  'workspace:current':  { invoke: true,  args: [],                     returns: Workspace },

  // GitHub
  'github:accounts':    { invoke: true,  args: [],                     returns: GitHubAccount[] },
  'github:login':       { invoke: true,  args: [],                     returns: GitHubAccount },
  'github:repos':       { invoke: true,  args: [string],               returns: GitHubRepo[] },

  // Browser
  'browser:open':       { invoke: true,  args: [string],               returns: void },
  'browser:reload':     { invoke: false, args: [] },
  'browser:devtools':   { invoke: false, args: [boolean] },

  // Theme
  'theme:get':          { invoke: true,  args: [],                     returns: 'dark' | 'light' },
  'theme:set':          { invoke: true,  args: ['dark' | 'light'],     returns: void },
} as const;
```

## Key Dependencies

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zustand": "^5.0.0",
    "monaco-editor": "^0.52.0",
    "@xterm/xterm": "^5.5.0",
    "@xterm/addon-fit": "^0.10.0",
    "@xterm/addon-web-links": "^0.11.0",
    "simple-git": "^3.27.0",
    "chokidar": "^4.0.0",
    "node-pty": "^1.0.0",
    "electron-store": "^10.0.0",
    "lucide-react": "^0.460.0"
  },
  "devDependencies": {
    "electron": "^33.0.0",
    "electron-vite": "^3.0.0",
    "vite": "^6.0.0",
    "typescript": "^5.7.0",
    "tailwindcss": "^4.0.0",
    "@types/react": "^19.0.0"
  }
}
```

## Platform Notes

- **macOS**: Custom title bar with traffic lights. Use `titleBarStyle: 'hiddenInset'`. Drag region via `-webkit-app-region: drag`.
- **Windows/Linux**: Custom title bar with min/max/close buttons. Frame hidden via `frame: false`.
- **node-pty**: Requires native build. electron-rebuild handles this. On Windows, uses conpty.
- **Keychain**: Use `keytar` for GitHub token storage. Falls back to encrypted file on Linux.
