# Cursor IDE Research Findings

**Date:** 2026-03-24
**Version Analyzed:** Cursor 2.6.20 (based on VS Code 1.105.1)
**Publisher:** Anysphere, Inc.
**Installation paths:**
- App: `C:\Users\Josh\AppData\Local\Programs\cursor\`
- Config: `C:\Users\Josh\.cursor\`

---

## Architecture

- **Framework:** Electron (Chromium-based), forked from VS Code 1.105.1
- **Module system:** ESM (`"type": "module"` in package.json)
- **Main entry:** `out/main.js` (1.3 MB compiled/bundled)
- **UI framework:** SolidJS for Cursor-specific UI (trusted type policy `solidjs` in workbench.html), React in Claude Code webview extension
- **Build system:** Gulp-based (compile-time feature flag removal via `__GULPFILE_REMOVE_LINE_BEFORE_COMPILING__` patterns)
- **Local data:** SQLite for AI tracking (`ai-code-tracking.db`, schema version 4), electron-store pattern for settings
- **Telemetry:** Statsig client (`client-Bm4HJ0aDjXHQVsoACMREyLNxm5p6zzuzhO50MgtoT5D`), event proxy at `api3.cursor.sh/tev1/v1`
- **State management:** VS Code's built-in service/contribution architecture + extension API proposals
- **Package manager:** npm
- **Extension host:** Separate process for extensions, plus `background-composer` remote authority for agent execution in separate process/container
- **IPC:** VS Code IPC + custom TCP/TLS sockets (`cursor-socket` extension) for background composer communication

### Process Model

```
Main Process (Electron)
├── Renderer Process (Workbench UI)
│   ├── SolidJS components (AI bubbles, chat, agent toggle)
│   ├── Monaco Editor instances
│   └── Webview frames (extension UIs like Claude Code)
├── Extension Host Process (local extensions)
│   ├── cursor-agent-exec (agent execution engine)
│   ├── cursor-mcp (MCP protocol handler)
│   ├── cursor-retrieval (codebase indexing/RAG)
│   ├── cursor-commits (git metrics)
│   └── ... 16 Cursor-specific extensions
├── Background Composer Process (remote extension host)
│   ├── Resolved via cursor-resolver
│   ├── Connected via cursor-socket (TCP/TLS)
│   └── Runs agent work in isolated context
└── Shadow Workspace Process
    └── Hidden VS Code window for agent code staging
```

---

## Extension Architecture (How Cursor Layers AI on VS Code)

### 16 Cursor-Specific Extensions

| Extension | Purpose | Activation | Key APIs |
|-----------|---------|------------|----------|
| `cursor-agent-exec` | Agent execution engine — runs commands, file ops, tool use with approval | `*` (always) | `control`, `cursor`, `cursorTracing` |
| `cursor-mcp` | Model Context Protocol handler | `onStartupFinished`, `onUri` | `control`, `cursor`, `cursorTracing` |
| `cursor-browser-automation` | Browser automation MCP server | `onStartupFinished` | `control`, `cursor`, `cursorTracing` |
| `cursor-retrieval` | Codebase vector indexing + RAG semantic search | `onStartupFinished` | `textSearchProvider2`, `cursor` |
| `cursor-shadow-workspace` | Hidden staging window for agent code refinement | `onStartupFinished` | `cursor` |
| `cursor-socket` | TCP/TLS socket provider for IPC | `onResolveRemoteAuthority:background-composer` | `cursor`, `cursorNoDeps` |
| `cursor-resolver` | Remote authority resolver for background composer | `onResolveRemoteAuthority:background-composer` | `cursor`, `resolvers` |
| `cursor-commits` | Git commit tracking and usage metrics | `onStartupFinished` | `control`, `cursor` |
| `cursor-file-service` | File indexing service | Always | — |
| `cursor-deeplink` | `cursor://` protocol URI handler | `onStartupFinished` | `externalUriOpener` |
| `cursor-ndjson-ingest` | HTTP debug log server (port 7242-7942) | On command | — |
| `cursor-always-local` | Feature flags + experimentation + Docker dev envs | `onStartupFinished` | `control`, `cursor` |
| `cursor-polyfills-remote` | Compatibility layer for remote workspace | Always | — |
| `cursor-worktree-textmate` | TextMate grammar support for worktrees | — | — |
| `cursor-context-ast-typescript` | TypeScript AST context extraction | — | — |
| `theme-cursor` | 4 themes (dark, light, midnight, high contrast) | — | — |

### Key Architectural Patterns

1. **Shadow Workspace:** Hidden VS Code window where agents stage and refine code before presenting to user. Critical for multi-turn agent edits — user never sees intermediate junk.

2. **Background Composer:** Remote extension host process connected via TCP/TLS sockets. Enables agent work in an isolated context that doesn't block the UI thread. Resource label suffix: "cloud-agent".

3. **Codebase Indexing:** `cursor-retrieval` provides vector indexing with custom grep client, `.cursorignore` support, and GitHub OAuth integration for augmented retrieval results.

4. **MCP as Extension System:** `cursor-mcp` handles Model Context Protocol — standardized tool interface. Browser automation is an MCP server. External services (Figma, Notion, Sentry, Linear, etc.) connect via MCP.

5. **Feature Flags via Statsig:** A/B testing of AI features through `cursor-always-local` extension. Compile-time flags removed in production builds.

6. **Agent Execution Sandboxing:** `cursor-agent-exec` gates all agent file/tool operations behind user approval. Docker-based dev environments defined in `.cursor/environment.json` for fully sandboxed execution.

### Extension Replacement Map (VS Code → Cursor forks)

| Original | Cursor Fork |
|----------|------------|
| `ms-vscode-remote.remote-ssh` | `anysphere.remote-ssh` |
| `ms-vscode-remote.remote-containers` | `anysphere.remote-containers` |
| `ms-vscode-remote.remote-wsl` | `anysphere.remote-wsl` |
| `ms-python.vscode-pylance` | `anysphere.cursorpyright` |
| `ms-vscode.cpptools` | `anysphere.cpptools` |
| `ms-dotnettools.csharp` | `anysphere.csharp` |

**Blocked extensions:** `github.copilot`, `github.copilot-chat`, `ms-vscode.remote-explorer`

---

## UI Patterns

### Overall Layout

Standard VS Code layout inherited:
- **Title bar:** Platform-native (Windows: custom, macOS: native)
- **Activity bar:** Left icon rail
- **Sidebar:** Collapsible panel (file explorer, search, git, extensions, AI chat)
- **Editor area:** Tabbed editors with split support
- **Panel:** Bottom area (terminal, output, problems, debug console)
- **Status bar:** Bottom bar with git, language, encoding info

### Cursor-Specific UI Additions

- **Agent toggle:** Custom SVG icons (`agents-toggle-outline.svg` / `agents-toggle-filled.svg`) — 16x16 stroke-based outline, fill-based when active
- **AI bubbles:** Trusted type policies `aibubble`, `aibubble2`, `aibubbleSearch` for DOM manipulation of AI response rendering
- **Streaming markdown:** `streamingMarkdownPolicy` trusted type for live markdown rendering
- **Mermaid diagrams:** `mermaidDiagram`, `mermaidDiagram2`, `mermaidDiagramOuter` for rendering diagrams in AI responses
- **Anysphere UI framework:** `anysphereUiPolicy` trusted type — custom UI component layer

### Claude Code Webview (Chat UI)

The Claude Code extension renders as a VS Code webview. This is the most relevant UI for Prism since it shows how a chat interface integrates with an IDE.

#### Chat Container Layout
```
.chatContainer (flex column, full height)
├── .header (sticky, flex, 6px padding, 4px gap)
│   ├── .titleGroup (flex, max-width 300px, 6px border-radius)
│   └── Action buttons
├── .messagesContainer (flex column, grows, scrollable)
│   ├── Messages (flex column, 8px vertical padding each)
│   │   ├── User messages (inline-block, 6px border-radius, 1px border)
│   │   └── Assistant messages (full width, markdown rendered)
│   └── .messageGradient (150px fade overlay at bottom, z-index 2)
└── .inputContainer (absolute, bottom 16px, 16px horizontal inset, z-index 20)
    └── Chat input (Monaco-based textarea)
```

#### Message Rendering
- **User messages:** Inline-block, bordered (`1px solid`), `6px` border-radius, `4px 6px` padding, `pre-wrap` whitespace, max-width 100%
- **Assistant messages:** Full-width flex column, markdown-to-HTML rendered
- **Message spacing:** `8px` top/bottom padding, no gap between messages
- **Scroll area:** `20px` left/right padding, `40px` bottom padding (room for floating input)
- **Gradient overlay:** `150px` linear-gradient from transparent to background at bottom of scroll

#### Tool Call Display
- **Tool body:** `0.5px` border, `5px` border-radius, `8px` vertical margin
- **Tool body grid:** CSS Grid with `max-content 1fr` columns (label + content)
- **Tool name:** `font-weight: 700` (bold), monospace for secondary text at `0.85em`
- **Tool output:** `pre-wrap`, `break-word`, monospace at `0.85em`, max-height `60px` with gradient mask clip
- **Tool summary:** `-webkit-line-clamp: 2` (truncated to 2 lines)

#### Permission/Approval UI
- **Container:** Flex column, `8px` border-radius, `8px` padding, `1px` border, max-height `70vh`
- **Buttons:** Full width, `4px` border-radius, `6px 8px` padding, `font-weight: 500`
- **Focused button:** Filled background, `font-weight: 700`, no border
- **Box shadow on buttons:** `inset 0 0 0 1px` transparent inner border

#### Input Area
- **Position:** Absolute, floats above messages, `z-index: 20`
- **Inset:** `16px` from bottom and sides
- **Input field:** Monaco-based textarea with auto-resize mirror div, `4px 6px` padding

#### Header
- **Height:** Auto-fit (6px padding + content)
- **Border:** `1px` solid bottom border
- **Title:** Max-width `300px`, overflow hidden, `6px` border-radius group
- **Gap:** `4px` between header items, `6px` between title elements

### Diff/Code Review
- Uses Monaco Editor's built-in diff viewer
- Hidden lines: Collapsible with ellipsis, `13px` font, `14px` line-height
- Hover cursors: `n-resize`, `s-resize`, `ns-resize` for expanding regions

---

## Color System

### Dark Theme (Primary — `cursor-dark-color-theme.json`)

| Token | Hex | Usage |
|-------|-----|-------|
| Background | `#181818` | Editor + main background |
| Foreground | `#E4E4E4EB` (~92% opacity) | Primary text |
| Surface (darker) | `#141414` | Terminal bg, inactive tabs, sidebar |
| Selection | `#404040` | Text selection |
| Line Highlight | `#262626` | Current line |
| Input bg | `#E4E4E40A` (~4% opacity) | Extremely transparent |
| Input border | `#E4E4E413` (~7% opacity) | Subtle border |
| Placeholder | `#E4E4E45E` (~37% opacity) | Input placeholder |
| Button primary bg | `#81A1C1` | Primary action (steel blue) |
| Button primary fg | `#191c22` | Button text (dark) |
| Button primary hover | `#87A6C4` | Hover state |
| Button secondary bg | `#626262` | Secondary actions |
| Tab active bg | `#181818` | Active tab matches editor |
| Tab inactive bg | `#141414` | Inactive tab recedes |
| Tab inactive fg | `#E4E4E42` (~16% opacity) | Very dim |

**Status Colors:**
| Color | Hex | Usage |
|-------|-----|-------|
| Green (added) | `#3FA266` | Git added, success |
| Bright green | `#70B489` | Bright variant |
| Red (deleted) | `#E34671` | Git deleted, errors |
| Bright red | `#FC6B83` | Terminal error |
| Yellow (modified) | `#D2943E` | Git modified |
| Bright yellow | `#F1B467` | Warnings |
| Blue | `#81A1C1` | Primary actions, links |
| Cyan | `#88C0D0` | Find match, info |
| Magenta | `#B48EAD` | Special/purple |

**Terminal ANSI (Dark):**
| Color | Normal | Bright |
|-------|--------|--------|
| Black | `#242424` | — |
| Red | `#FC6B83` | — |
| Green | `#3FA266` | `#70B489` |
| Yellow | `#D2943E` | `#F1B467` |
| Blue | `#81A1C1` | `#87A6C4` |
| Magenta | `#B48EAD` | `#B48EAD` |
| Cyan | `#88C0D0` | — |
| White | `#E4E4E4` | — |

### Light Theme (`cursor-light-color-theme.json`)

| Token | Hex | Usage |
|-------|-----|-------|
| Background | `#FCFCFC` | Editor |
| Foreground | `#141414EB` | Primary text |
| Sidebar bg | `#F3F3F3` | Panel backgrounds |
| Button bg | `#3C7CAB` | Primary action (deeper blue) |
| Button hover | `#055180` | Darker on hover |
| Selection | `#1414141E` (~12% opacity) | Text selection |
| Line Highlight | `#EDEDED` | Current line |
| Error | `#CF2D56` | Error foreground |
| Warning | `#DB704B` | Warning |
| Added | `#1F8A65` | Git added |
| Deleted | `#CF2D56` | Git deleted |
| Modified | `#C08532` | Git modified |

### Midnight Theme (`Cursor Dark Midnight`)

| Token | Hex |
|-------|-----|
| Background | `#1e2127` |
| Foreground | `#7b88a1` |
| Selection | `#434c5e99` |
| Line Highlight | `#434c5e33` |
| Added | `#a3be8c` |
| Deleted | `#bf616a` |
| Error | `#bf616a` |

### Claude Code Webview Colors

| Token | Value | Usage |
|-------|-------|-------|
| Brand orange | `#D97757` | Claude logo, spinner, accent |
| Button orange | `#C6613F` | Darker hover variant |
| Ivory | `#FAF9F5` | Light offwhite |
| Slate | `#141413` | Dark base |
| Success | `#22C55E` | Busy/connected state |
| Pending | `#3B82F6` | Blue pending state |
| Warning | `#E5A54B` | Amber warning |

### CSS Variable System (`--cursor-*`)

Cursor uses a layered variable system built on `color-mix(in srgb, ...)`:

**Background hierarchy (4 levels):**
- `--cursor-bg-primary`: `color-mix(in srgb, foreground 36-48%, transparent)`
- `--cursor-bg-secondary`: `color-mix(in srgb, foreground 8-24%, transparent)`
- `--cursor-bg-tertiary`: `color-mix(in srgb, foreground 4-16%, transparent)`
- `--cursor-bg-quaternary`: `color-mix(in srgb, foreground 4-10%, transparent)`

**Icon/text hierarchy (4 levels):**
- `--cursor-icon-primary`: `color-mix(in srgb, foreground 86-92%, transparent)`
- `--cursor-icon-secondary`: `color-mix(in srgb, foreground 56%, transparent)`
- `--cursor-icon-tertiary`: various lower percentages
- `--cursor-icon-quaternary`: `color-mix(in srgb, foreground 12-48%, transparent)`

**Status colors use `--vscode-charts-*` mapping:**
- Green: `var(--vscode-charts-green)` + 6-24% transparent mix
- Red: `var(--vscode-charts-red)` + 6-24% transparent mix
- Yellow: `var(--vscode-charts-yellow)` + 6-24% transparent mix
- Cyan/Blue: `var(--vscode-charts-blue)` + 12-24% transparent mix
- Purple: `var(--vscode-charts-purple)` + 6-24% transparent mix

**Border colors:**
- `--cursor-border-secondary`: `color-mix(in srgb, foreground 15%, transparent)`

**Fill hierarchy:**
- `--cursor-fill-tertiary`: `color-mix(in srgb, foreground 6-8%, transparent)`
- `--cursor-fill-quaternary`: `color-mix(in srgb, foreground 4%, transparent)`

---

## Typography

### Fonts

| Context | Family | Size | Weight |
|---------|--------|------|--------|
| UI body | `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | 12px | 400 |
| Chat text | `var(--vscode-chat-font-family)` | 13px | 400 |
| Code/editor | JetBrains Mono (bundled) | 13px | 400 |
| Small UI | System sans-serif | 11px | 400 |
| Fine print | System sans-serif | 9px | 400 |
| Tool names | Monospace | 0.85em (~11px) | 700 |
| Tool output | Monospace | 0.85em (~11px) | 400 |
| Headings | System sans-serif | 14-16px | 500-600 |

### Icon Fonts
- **Codicon** (`codicon.ttf`, 139KB) — VS Code's icon font
- **Cursor Icons Outline** (`cursor-icons-outline.woff2`, 89KB) — Cursor's custom icon font

---

## Spacing & Layout

### Claude Code Webview Spacing Tokens
```
--app-spacing-small:   4px
--app-spacing-medium:  8px
--app-spacing-large:   12px
--app-spacing-xlarge:  16px
```

### Cursor CSS Spacing Scale
```
--cursor-spacing-0-5:  2px
--cursor-spacing-1:    4px
--cursor-spacing-1-5:  6px
--cursor-spacing-2:    8px
--cursor-spacing-2-5:  10px
--cursor-spacing-3:    12px
--cursor-spacing-4:    16px
```

### Border Radius
```
Claude Code webview:
  --corner-radius-small:  4px
  --corner-radius-medium: 6px
  --corner-radius-large:  8px

Cursor system:
  --cursor-radius-sm: small components
  --cursor-radius-md: medium components
```

### Shadow System
```
--cursor-box-shadow-sm:  0 1px 2px, 0 2px 8px (2 layers)
--cursor-box-shadow-base: 0 1px 2px, 0 4px 8px -1px, 0 8px 24px -4px (3 layers)
--cursor-box-shadow-lg:  0 1px 3px, 0 4px 8px -1px, 0 12px 20px -4px, 0 20px 32px -8px (4 layers)
--cursor-box-shadow-xl:  0 1px 3px, 0 4px 8px -1px, 0 10px 20px -4px, 0 20px 36px -8px, 0 32px 48px -12px (5 layers)
```

### Key Dimensions
| Element | Value |
|---------|-------|
| Chat message padding | `8px` top/bottom |
| Chat scroll padding | `20px` sides, `40px` bottom |
| Input inset from edges | `16px` |
| Header padding | `6px` |
| Header gap | `4px` |
| Title max-width | `300px` |
| Tool body border-radius | `5px` |
| Tool body margin | `8px 0` |
| Tool output max-height | `60px` (with gradient clip) |
| Permission container max-height | `70vh` |
| List item padding | `4px 8px` |
| List gap | `2px` |
| Gradient overlay height | `150px` |
| Markdown paragraph margin | `8px 0` |
| Markdown list padding-left | `20px` |

---

## Animations

### Claude Code Webview
```css
@keyframes fadeIn {
  0% { opacity: 0; }
  100% { opacity: 1; }
}
/* Duration: 0.3s, easing: ease-in-out */
```

### Cursor Loading Spinner
- 8 rotating circles
- Animation duration: `0.6s` per circle
- Stagger delay: `0.075s` increments (0ms → 0.525s)
- Easing: `linear infinite`

---

## Interaction Patterns

### Keyboard Shortcuts (Claude Code Extension)

| Shortcut | Action |
|----------|--------|
| `Ctrl+Escape` / `Cmd+Escape` | Focus/blur Claude Code panel |
| `Ctrl+Shift+Escape` / `Cmd+Shift+Escape` | Open Claude in new tab |
| `Alt+K` / `Cmd+Alt+K` | Insert @-mention |
| `Ctrl+N` / `Cmd+N` | New conversation (when focused) |

### Permission Modes
- **Default:** Standard approval flow
- **Accept Edits:** Auto-accept file edits
- **Plan Mode:** Planning only, no execution
- **Bypass Permissions:** Dangerous — auto-approve everything

Visual indicator colors by mode:
- Default: `#D97757` (orange spinner)
- Accept Edits: primary foreground
- Plan: `var(--vscode-focusBorder)` (blue)
- Bypass/Auto: error foreground (red)

### Chat Input
- Monaco-based textarea (not raw `<textarea>`)
- Auto-resize via mirror div
- `Ctrl+Enter` to send (configurable)
- @-mention support with picker overlay
- Inherits font from body

### Tool Approval Flow
1. Tool call appears in chat with name + summary (2-line clamp)
2. Expandable body shows grid of parameters
3. Permission request container overlays with approve/reject buttons
4. Focused button gets filled background + bold weight
5. On approval, tool output appears with max-height clip + gradient mask

---

## Data Patterns

### Local Storage
- **AI tracking:** `ai-code-tracking.db` (SQLite, 73KB, schema v4, 18 pages)
- **Settings:** VS Code's standard settings.json pattern
- **MCP auth:** Per-project `mcp_auth.json` files
- **IDE state:** `ide_state.json` (recent files, session tracking)
- **Terminal history:** Numbered files per project in `terminals/` subdirectory
- **Debug logs:** `.cursor/debug.log` via NDJSON ingest server

### Project-Level Data
```
.cursor/projects/{encoded-path}/
├── mcps/                    (MCP server configs per project)
│   ├── plugin-figma-figma/
│   ├── plugin-github-github/
│   ├── plugin-supabase-supabase/
│   └── plugin-vercel-vercel/
├── terminals/               (terminal session files)
├── agent-transcripts/       (agent conversation logs)
├── agent-notes/             (conversation notes)
└── subagents/               (subagent state/transcripts)
```

### Codebase Indexing
- Vector indexing via `cursor-retrieval`
- Respects `.cursorignore` and `.cursorindexingignore` (custom file types registered)
- Semantic search via custom grep client
- GitHub OAuth for augmented retrieval

### Skills System
6 built-in managed skills:
1. `shell` — Execute shell commands
2. `create-rule` — Create cursor rules
3. `create-skill` — Create new agent skills
4. `create-subagent` — Create subagents
5. `migrate-to-skills` — Migrate from old format
6. `update-cursor-settings` — Update IDE settings

Each skill has a `SKILL.md` with YAML frontmatter + markdown instructions.

### Trusted MCP Services
Cursor trusts these MCP endpoints natively:
- `mcp.notion.com`, `mcp.sentry.dev`, `mcp.atlassian.com`
- `mcp.intercom.com`, `mcp.asana.com`, `mcp.linear.app`
- `mcp.squareup.com`, `mcp.figma.com`, `mcp.context7.com`, `mcp.prisma.io`

---

## Key Takeaways for Prism Implementation

### Architecture Decisions

| Cursor Pattern | Why It Matters | Prism Adaptation |
|----------------|----------------|------------------|
| **Shadow workspace** for agent staging | Users never see half-baked agent edits | Implement a staging buffer — agent edits accumulate invisibly, then present as a diff for approval |
| **Background composer** as separate process | Agent work doesn't block UI | Run Claude Code CLI in separate node-pty process, pipe structured output back to renderer |
| **MCP as extension system** | Standardized tool interface | Support MCP servers as first-class integrations — Prism can connect to same ecosystem |
| **SolidJS for AI UI** | Performance-critical reactive updates for streaming | Consider SolidJS or fine-grained reactivity for streaming terminal output and chat bubbles |
| **Feature flags via Statsig** | A/B test AI features without deploys | Not needed for v1, but plan for a feature flag system early |
| **Extension replacement map** | Block competitors, control experience | Not applicable — Prism isn't an extension platform |

### UI/UX Decisions

| Cursor Pattern | Why It Matters | Prism Adaptation |
|----------------|----------------|------------------|
| **Chat panel as sidebar OR panel** (configurable) | Users have different preferences for AI placement | Support dockable AI panel — sidebar, bottom panel, or floating |
| **Monaco-based chat input** | Rich editing, @-mentions, syntax awareness | Use Monaco for input field — get autocomplete, multi-line, and @-mentions for free |
| **Tool output with 60px clip + gradient** | Prevents tool dumps from overwhelming chat | Implement collapsible tool output with max-height + "Show more" expand |
| **Permission mode color coding** | Instant visual awareness of agent freedom level | Adopt color-coded status — green/orange/red for agent permission level |
| **4-level opacity hierarchy** | Creates depth without multiple distinct colors | Use opacity-based hierarchy: 92%, 56%, ~30%, ~10% from single foreground color |
| **`color-mix(in srgb, ...)` for theming** | Derive entire palette from foreground + background | Adopt `color-mix` approach — reduces token count, auto-adapts to any base theme |
| **150px gradient overlay at scroll bottom** | Smoothly transitions content into input area | Implement gradient overlay between terminal/chat output and input area |
| **Inline permission UI in chat flow** | Approval doesn't break context | Show approve/reject inline in the terminal output stream, not as modal dialogs |
| **CSS Modules with unique suffixes** | Scoped styles, no collisions | Use CSS Modules or Tailwind for component isolation |

### Terminal Integration

| Cursor Pattern | Why It Matters | Prism Adaptation |
|----------------|----------------|------------------|
| **Terminal completion provider API** | Shell autocomplete in terminal | Prism's command resolution engine already plans this — validate against Cursor's approach |
| **NDJSON ingest server** for debug logs | Structured logging from background processes | Use structured JSON logging from Claude CLI process for agent activity tracking |
| **Terminal sessions stored per-project** | Session persistence across restarts | Store terminal history in project-scoped storage |

### Data Architecture

| Cursor Pattern | Why It Matters | Prism Adaptation |
|----------------|----------------|------------------|
| **SQLite for AI tracking** | Structured queries on AI usage data | Use SQLite (via better-sqlite3 or sql.js) for session logs, command history, AI interaction tracking |
| **Per-project MCP configs** | Project-specific tool access | Store MCP/tool configs per workspace |
| **`.cursorignore` pattern** | Control what AI can see | Implement `.prismignore` or respect existing `.cursorignore` files |
| **Skills as markdown files** | Human-readable, version-controllable agent instructions | Adopt SKILL.md pattern for custom command definitions |

### Design System Comparison (Cursor vs. Prism spec)

| Aspect | Cursor | Prism (current spec) | Delta |
|--------|--------|---------------------|-------|
| Base bg (dark) | `#181818` | `#09090B` | Prism is darker — more contrast, better for terminal-first |
| Surface | `#141414` | `#111113` | Very close |
| Foreground | `#E4E4E4` (92%) | `#FAFAFA` | Prism brighter — higher contrast ratio |
| Accent | `#81A1C1` (steel blue) | `#6366F1` (indigo) | Different hue — Prism's indigo is more distinctive |
| Success | `#3FA266` | `#22C55E` | Both green, Prism slightly brighter |
| Error | `#E34671` | `#EF4444` | Both red, Prism more standard |
| Warning | `#D2943E` | `#FBBF24` | Prism's amber is brighter/warmer |
| Font (UI) | System sans-serif, 12px | Inter, 13px | Prism slightly larger — better readability |
| Font (code) | JetBrains Mono, 13px | JetBrains Mono, 14px | Prism slightly larger |
| Spacing base | 2px increments | 4px increments | Prism's is simpler |
| Border radius | Mixed (4-8px) | 6px/8px/12px | Prism more consistent |
| Motion | 0.3-0.6s | 120-200ms | Prism faster — correct for terminal-first |

---

## Security Observations

- Settings schema enforces JSON validation on all config
- MCP authentication tracked per-server with separate `mcp_auth.json` files
- Permission modes gate agent actions (default → accept edits → bypass)
- Trusted type policies restrict DOM manipulation to known-safe patterns
- Content Security Policy with `require-trusted-types-for: 'script'`
- Build integrity checksums for tampering detection
- GitHub Copilot extensions explicitly blocked from marketplace
- Terminal command execution requires explicit user permission
