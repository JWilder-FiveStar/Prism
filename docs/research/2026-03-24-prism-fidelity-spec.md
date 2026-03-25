# Implementation Spec: Prism IDE Shell & Core UI

Based on: Cursor IDE Research (docs/research/2026-03-24-cursor-research.md)
Direction Mockup: docs/research/2026-03-24-prism-direction-mockup.html
Refined Mockup: docs/research/2026-03-24-prism-refined-mockup.html
Design Tokens: design-tokens.md
Architecture: architecture.md
Terminal Intelligence: terminal-intelligence.md

---

## Fidelity Requirements

Each requirement has:
- **ID** (F-XXX)
- **Category** (layout | typography | color | animation | interaction | data | behavior)
- **Requirement** (one concrete, verifiable statement)
- **Reference** (Research, Mockup, or Spec doc — specifies which)
- **Priority** (must-have | should-have | nice-to-have)

---

### Layout — IDE Shell

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-001 | layout | App window uses Electron with a custom title bar on Windows/Linux (32px height) and native title bar on macOS (40px height) | Mockup + design-tokens.md | must-have |
| F-002 | layout | Sidebar collapsed width is exactly 48px; expanded width is exactly 240px | design-tokens.md | must-have |
| F-003 | layout | Sidebar is a vertical flex column with `align-items: center`, 8px top/bottom padding, 2px gap between icons | Mockup | must-have |
| F-004 | layout | Sidebar icons are 36x36px touch targets with 6px border-radius | Mockup | must-have |
| F-005 | layout | Active sidebar icon has a 2px-wide accent-colored indicator on the left edge, inset 8px from top and bottom | Mockup | must-have |
| F-006 | layout | Tab bar height is exactly 34px with 4px horizontal padding | Mockup | must-have |
| F-007 | layout | Status bar height is exactly 24px with 12px horizontal padding and 12px gap between items | design-tokens.md + Mockup | must-have |
| F-008 | layout | Main content area fills remaining space as a flex column (sidebar + content) | Mockup | must-have |
| F-009 | layout | Title bar displays traffic lights (macOS) or window controls (Win/Linux) on the left, navigation arrows, workspace pill, and action buttons on the right | Mockup | must-have |
| F-010 | layout | Workspace pill has 4px 10px padding, 6px border-radius, 1px border using `--border-default`, 6px gap between dot and text | Mockup | must-have |
| F-011 | layout | IDE frame has 10px border-radius with `overflow: hidden` and 1px border using `--border-default` | Mockup | must-have |
| F-012 | layout | Panels (editor, terminal, browser, chat) resize via draggable splitters with 200ms ease-out transitions on grid-template changes | design-tokens.md | should-have |

### Layout — Terminal Area

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-020 | layout | Terminal area uses 12px top padding, 16px horizontal padding | Mockup | must-have |
| F-021 | layout | Terminal lines have 2px vertical margin and 20px line-height | Mockup | must-have |
| F-022 | layout | Suggestions bar has `--bg-surface` background, 1px top border using `--border-subtle`, 6px 12px padding, 6px gap, and wraps on overflow | Mockup | must-have |
| F-023 | layout | Suggestion pills have 4px 10px padding, 4px border-radius, 1px border using `--border-subtle` | Mockup | must-have |

### Layout — Autocomplete Overlay

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-030 | layout | Autocomplete overlay has `--bg-elevated` background, 1px border `--border-default`, 8px border-radius, 8px top/bottom padding, max-width 420px | Mockup | must-have |
| F-031 | layout | Overlay appears 28px left-indented from the terminal prompt and 8px below the cursor line | Mockup | must-have |
| F-032 | layout | Overlay casts a box-shadow: `0 4px 16px rgba(0,0,0,0.3), 0 1px 4px rgba(0,0,0,0.15)` | Mockup | should-have |
| F-033 | layout | Autocomplete items have 4px 12px padding with 12px gap between flag and description | Mockup | must-have |
| F-034 | layout | Group headers have 6px 12px 2px padding | Mockup | must-have |

### Layout — Command Resolution Banner

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-040 | layout | Resolution banner has `--bg-surface` background, 1px border with `rgba(accent, 0.2)` tint, 8px border-radius, 10px 14px padding, max-width 380px | Mockup | must-have |
| F-041 | layout | Warning variant uses `rgba(warning, 0.2)` border tint instead of accent | Mockup | must-have |
| F-042 | layout | Keyboard hints use inline `kbd` elements: 1px 4px padding, 3px border-radius, 1px border `--border-default`, `--bg-elevated` background, 10px monospace font | Mockup | must-have |

### Layout — Editor + Browser Split

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-050 | layout | Editor line numbers column is 44px wide with right-aligned text and 10px right padding | Mockup | must-have |
| F-051 | layout | Editor code area has 8px top/bottom padding and 8px left padding | Mockup | must-have |
| F-052 | layout | Browser preview pane occupies ~42% width with 1px left border using `--border-subtle` | Mockup | should-have |
| F-053 | layout | Browser address bar is 32px tall with navigation buttons (11px font), URL input (4px border-radius, 3px 8px padding, 11px monospace font) | Mockup | must-have |
| F-054 | layout | Bottom panel tabs are 28px tall with 11px uppercase text, 0.02em letter-spacing | Mockup | must-have |

### Layout — Sub-Agent Split

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-060 | layout | Sub-agent pane has a 2px left border colored with `--info` | Mockup + Research | must-have |
| F-061 | layout | Sub-agent pane uses a slightly lighter background than base: `#0D0D10` in dark mode, `#F5F5F8` in light mode | Mockup | must-have |
| F-062 | layout | Agent header has 11px font, 500 weight, 0.02em letter-spacing, colored with `--info`, 8px bottom margin, with a 6px colored dot | Mockup | must-have |
| F-063 | layout | Maximum 3 agent panes visible simultaneously with a "+N more" overflow indicator | terminal-intelligence.md | should-have |

### Layout — Tool Approval (Research-Informed)

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-070 | layout | Tool call card has 1px border using `--border-default`, 5px border-radius, with header and collapsible body | Mockup + Research | must-have |
| F-071 | layout | Tool call header has 8px 12px padding, `--bg-surface` background, with icon (16px), name (bold), path (monospace), and status aligned right | Mockup | must-have |
| F-072 | layout | Tool call body has max-height 80px with CSS mask gradient fade (`linear-gradient(to bottom, black 50px, transparent 80px)`), monospace 11px font, 8px 12px padding | Mockup + Research | must-have |
| F-073 | layout | "Show more" expand toggle has 4px 12px padding, 11px font, 1px top border using `--border-subtle` | Mockup | must-have |
| F-074 | layout | Pending tool call card has accent-colored border (`--accent`) instead of default | Mockup | must-have |
| F-075 | layout | Permission request container has 8px border-radius, 8px padding, 1px border, `--bg-surface` background | Mockup + Research | must-have |
| F-076 | layout | Permission action buttons are full-width, 4px border-radius, 6px 8px padding, with 6px gap between them | Mockup + Research | must-have |

### Layout — Diff Staging (Research-Informed)

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-080 | layout | Diff file header has 6px 12px padding, `--bg-surface` background, 1px bottom border, with path, badge, line counts, and accept/reject buttons | Mockup | must-have |
| F-081 | layout | Diff lines have 20px line-height, 12px horizontal padding, with 36px-wide right-aligned line number column (8px right padding) | Mockup | must-have |
| F-082 | layout | Collapsed unchanged regions display centered with ellipsis text, `--bg-surface` background, 2px vertical padding | Mockup | must-have |
| F-083 | layout | File badge is a pill: 10px font, 1px 6px padding, 10px border-radius | Mockup | must-have |
| F-084 | layout | Accept button: `--success` background, white text, 500 weight. Reject button: transparent background, inset 1px border | Mockup | must-have |

### Layout — Chat + Terminal Split (Research-Informed)

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-090 | layout | Chat panel width is 380px with 1px right border using `--border-subtle` | Mockup | should-have |
| F-091 | layout | Chat header has 8px 12px padding, 1px bottom border, `--bg-surface` background, with Claude icon, model badge (11px, `--bg-elevated` background, 2px 6px padding, 4px radius), and mode indicator | Mockup | must-have |
| F-092 | layout | Chat messages area has 16px padding, flex column, no gap between messages, each message has 8px top/bottom padding | Mockup + Research | must-have |
| F-093 | layout | User messages are inline-block, 1px border `--border-default`, 6px border-radius, `--bg-input` background, 4px 8px padding, pre-wrap whitespace | Mockup + Research | must-have |
| F-094 | layout | Chat gradient overlay at bottom is 80px tall, linear-gradient from transparent to `--bg-base`, pointer-events none, z-index 2 | Mockup + Research | must-have |
| F-095 | layout | Chat input is absolute positioned: bottom 12px, left/right 12px, z-index 20 | Mockup + Research | must-have |
| F-096 | layout | Chat input has 8px 12px padding, `--bg-elevated` background, 1px border `--border-default`, 8px border-radius | Mockup | must-have |
| F-097 | layout | Chat input hint below field: 10px font, `--text-ghost` color, flex with space-between | Mockup | nice-to-have |

---

### Typography

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-100 | typography | UI font is Inter at 13px, 400 weight, -0.01em letter-spacing | design-tokens.md | must-have |
| F-101 | typography | Editor and terminal font is JetBrains Mono at 13px (terminal) / 14px (editor), 400 weight | design-tokens.md + Mockup | must-have |
| F-102 | typography | Panel headers use Inter 12px, 500 weight, 0.02em letter-spacing, uppercase | design-tokens.md | must-have |
| F-103 | typography | Tab labels use Inter 13px, 400 weight (inactive) / 500 weight (active) | design-tokens.md | must-have |
| F-104 | typography | Status bar text is 11px, `--text-tertiary` color | Mockup | must-have |
| F-105 | typography | Autocomplete group headers: 10px, 500 weight, uppercase, 0.04em letter-spacing, `--text-ghost` | Mockup | must-have |
| F-106 | typography | Autocomplete flags: monospace 12px, `--accent-hover` color, min-width 200px | Mockup | must-have |
| F-107 | typography | Autocomplete descriptions: 12px, `--text-tertiary` (normal) / `--text-secondary` (selected) | Mockup | must-have |
| F-108 | typography | Tool call name: 12px, font-weight 700 (bold) | Mockup + Research | must-have |
| F-109 | typography | Tool call path: monospace 11px, `--info` color | Mockup | must-have |
| F-110 | typography | Tool call body: monospace 11px, `--text-secondary`, pre-wrap, word-break break-word, 18px line-height | Mockup + Research | must-have |
| F-111 | typography | Permission title: 12px, 500 weight, `--text-primary` | Mockup | must-have |
| F-112 | typography | Chat assistant messages: 13px, `--text-primary`, 1.6 line-height | Mockup | must-have |
| F-113 | typography | Chat inline code: monospace 11px, `--bg-elevated` background, 1px 4px padding, 3px border-radius | Mockup | must-have |
| F-114 | typography | Diff line content: monospace 13px, pre whitespace | Mockup | must-have |

---

### Color

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-120 | color | Dark mode base background is `#09090B` | design-tokens.md | must-have |
| F-121 | color | Dark mode surface background is `#111113` | design-tokens.md | must-have |
| F-122 | color | Dark mode elevated background is `#18181B` | design-tokens.md | must-have |
| F-123 | color | Dark mode primary text is `#FAFAFA` | design-tokens.md | must-have |
| F-124 | color | Dark mode secondary text is `#A1A1AA` | design-tokens.md | must-have |
| F-125 | color | Dark mode tertiary text is `#63636E` | design-tokens.md | must-have |
| F-126 | color | Dark mode ghost text is `#3F3F46` | design-tokens.md | must-have |
| F-127 | color | Accent color is `#6366F1` (indigo) with hover `#818CF8` and muted `rgba(99,102,241,0.12)` | design-tokens.md | must-have |
| F-128 | color | Borders use opacity-based values: subtle `rgba(255,255,255,0.06)`, default `rgba(255,255,255,0.10)`, strong `rgba(255,255,255,0.16)` | design-tokens.md | must-have |
| F-129 | color | Semantic colors: success `#22C55E`, warning `#FBBF24`, error `#EF4444`, info `#38BDF8`, AI `#A78BFA` | design-tokens.md | must-have |
| F-130 | color | Light mode inverts all surface, text, border, and accent tokens per design-tokens.md light mode table | design-tokens.md | must-have |
| F-131 | color | Terminal prompt uses `--accent` color | Mockup | must-have |
| F-132 | color | AI response marker (`⟩`) uses `--ai` color (`#A78BFA`) | Mockup | must-have |
| F-133 | color | File paths in terminal use `--info` with underline at 27% opacity (`rgba(56,189,248,0.27)`) | Mockup | should-have |
| F-134 | color | Selected autocomplete item has `--accent-muted` background and `--text-primary` text | Mockup | must-have |
| F-135 | color | Diff added lines: `rgba(34,197,94,0.08)` background, `--success` text | Mockup | must-have |
| F-136 | color | Diff removed lines: `rgba(239,68,68,0.08)` background, `--error` text | Mockup | must-have |
| F-137 | color | Permission approve button: `--accent` background, white text | Mockup | must-have |
| F-138 | color | Permission deny button: transparent background, `inset 0 0 0 1px --border-default` box-shadow | Mockup + Research | must-have |
| F-139 | color | Mode indicators: default=`--ai`, plan=`--info` with 10% bg, accept-edits=`--warning` with 10% bg, bypass=`--error` with 10% bg | Mockup + Research | must-have |
| F-140 | color | Sub-agent pane slightly lighter than base: dark `#0D0D10`, light `#F5F5F8` | Mockup | should-have |
| F-141 | color | Chat input focus: border changes to `--accent` with `0 0 0 1px var(--accent)` box-shadow | Mockup | must-have |

### Color — Syntax Theme

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-150 | color | Keywords: dark `#A5B4FC`, light `#4338CA` | design-tokens.md | must-have |
| F-151 | color | Strings: dark `#34D399`, light `#059669` | design-tokens.md | must-have |
| F-152 | color | Functions: dark `#7DD3FC`, light `#2563EB` | design-tokens.md | must-have |
| F-153 | color | Numbers: dark `#FCD34D`, light `#B45309` | design-tokens.md | must-have |
| F-154 | color | Types: dark `#C4B5FD`, light `#7C3AED` | design-tokens.md | must-have |
| F-155 | color | Comments: dark `#4B5563`, light `#9CA3AF` | design-tokens.md | must-have |
| F-156 | color | Punctuation: dark `#63636E`, light `#9D9DA6` | design-tokens.md | must-have |

---

### Animation

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-160 | animation | Hover state transitions use 120ms ease-out on background-color and border-color | design-tokens.md | must-have |
| F-161 | animation | Panel transitions (collapse/expand, resize) use 200ms ease-out | design-tokens.md | must-have |
| F-162 | animation | Autocomplete overlay entrance: fade in + translate Y 4px, 200ms ease-out | Mockup | should-have |
| F-163 | animation | Cursor blink: opacity pulses between 1 and 0.4 over 1.2s ease-in-out infinite | Mockup | should-have |
| F-164 | animation | All animations wrapped in `@media (prefers-reduced-motion: no-preference)` | design-tokens.md | must-have |
| F-165 | animation | Toast notifications: enter by sliding up 12px + fade in (200ms), exit by fade out (150ms), auto-dismiss after 5s | design-tokens.md | should-have |
| F-166 | animation | No bouncing, no overshooting, no spring physics | design-tokens.md | must-have |
| F-167 | animation | Pending tool call status dot pulses with the cursor-blink animation (1.2s ease-in-out infinite) | Mockup | should-have |

---

### Interaction

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-170 | interaction | Sidebar icons toggle active sidebar panel on click; clicking active icon collapses sidebar | architecture.md | must-have |
| F-171 | interaction | Tabs support click to switch, middle-click to close, drag to reorder | architecture.md | must-have |
| F-172 | interaction | Tab "+" button creates a new terminal tab | Mockup | must-have |
| F-173 | interaction | Command resolution banner responds to Enter (execute), Esc (cancel), Tab (edit command) | Mockup + terminal-intelligence.md | must-have |
| F-174 | interaction | Autocomplete overlay navigates with Up/Down arrows, selects with Enter/Tab, dismisses with Esc | terminal-intelligence.md | must-have |
| F-175 | interaction | Suggestion pills in the suggestions bar are clickable and insert the command into the terminal | Mockup | must-have |
| F-176 | interaction | Tool call "Show more" / "Show less" toggle expands/collapses the tool output body, removing/restoring the gradient mask | Mockup | must-have |
| F-177 | interaction | Permission approve/deny/always buttons send the decision to the Claude CLI process | Mockup + Research | must-have |
| F-178 | interaction | "Always allow" permission creates a persistent rule for that tool type in the session | Research | should-have |
| F-179 | interaction | Diff accept/reject buttons apply per-file; "Accept all" / "Reject all" in the summary bar apply to all files | Mockup | must-have |
| F-180 | interaction | Diff collapsed regions expand on click to reveal hidden unchanged lines | Mockup | should-have |
| F-181 | interaction | Chat input focuses on `Ctrl+L` / `Cmd+L` keyboard shortcut | Research | should-have |
| F-182 | interaction | `@` in chat input opens mention picker (files, symbols) | Mockup | should-have |
| F-183 | interaction | `/` in chat input opens slash command picker | Mockup | should-have |
| F-184 | interaction | Theme toggle switches between dark and light mode globally | Mockup | must-have |
| F-185 | interaction | Workspace pill dropdown shows list of recent workspaces for switching | architecture.md | should-have |

---

### Data

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-190 | data | Terminal sessions persist across app restarts using project-scoped storage | Research | should-have |
| F-191 | data | Claude CLI runs in a node-pty process, separate from the renderer | architecture.md | must-have |
| F-192 | data | Tool call state (pending/approved/denied/completed) is tracked in the terminal store | Mockup | must-have |
| F-193 | data | Diff staging state tracks per-file accept/reject decisions independently | Mockup | must-have |
| F-194 | data | Token usage and cost are calculated from Claude CLI output and displayed in the status bar | Mockup | should-have |
| F-195 | data | Permission mode (default/plan/accept-edits/bypass) is stored in workspace state and reflected in UI indicators | Mockup + Research | must-have |
| F-196 | data | Sub-agent detection is based on parsing terminal output markers from Claude CLI | terminal-intelligence.md | must-have |
| F-197 | data | Autocomplete data comes from a static CLI flag/command registry plus dynamic project script detection | terminal-intelligence.md | must-have |
| F-198 | data | Command resolution context is built by scanning package.json scripts, Makefile targets, and common framework CLIs on workspace open | terminal-intelligence.md | must-have |

---

### Behavior

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-200 | behavior | App launches to terminal-first view (Scene 0: boot state) with Claude Code greeting | Mockup | must-have |
| F-201 | behavior | Typing a natural language phrase (not a recognized command) triggers the command resolution engine | terminal-intelligence.md | must-have |
| F-202 | behavior | Command resolution shows the resolved command with source explanation before execution | Mockup + terminal-intelligence.md | must-have |
| F-203 | behavior | Autocomplete triggers on `--` or `/` after `claude` command prefix | Mockup + terminal-intelligence.md | must-have |
| F-204 | behavior | When Claude CLI spawns a sub-agent, Prism detects it and creates a split pane with the agent's info | Mockup + terminal-intelligence.md | must-have |
| F-205 | behavior | When Claude CLI requests a tool approval, Prism intercepts it and shows the inline permission UI instead of the raw CLI prompt | Mockup | must-have |
| F-206 | behavior | When Claude CLI produces a file diff, Prism can render it in the diff staging view with syntax highlighting | Mockup | must-have |
| F-207 | behavior | Chat panel and terminal show the same Claude session — chat shows formatted messages, terminal shows raw output | Mockup | should-have |
| F-208 | behavior | Error patterns (missing deps, port conflicts, type errors) are detected in terminal output and trigger contextual fix suggestions in the suggestions bar | terminal-intelligence.md | should-have |
| F-209 | behavior | Suggestions bar updates dynamically based on Claude state (paused → "Resume"), git state (uncommitted → "git commit"), and dev server state (running → URL) | terminal-intelligence.md | should-have |
| F-210 | behavior | Browser preview pane auto-opens and navigates to localhost URL when a dev server is detected in terminal output | architecture.md | should-have |
| F-211 | behavior | Dark mode is the default; theme preference persists across sessions | design-tokens.md | must-have |

---

### GitHub Multi-Account Switching

| ID | Category | Requirement | Reference | Priority |
|----|----------|-------------|-----------|----------|
| F-220 | layout | Workspace switcher dropdown in the title bar groups repos by GitHub account, with account headers showing avatar + username | architecture.md | must-have |
| F-221 | layout | Account switcher panel in the sidebar (Workspaces section) lists all connected GitHub accounts with color-coded indicators | architecture.md | must-have |
| F-222 | layout | Each account entry shows avatar (24px circle), username, and a status dot (connected/expired) | architecture.md | must-have |
| F-223 | layout | "Add account" button at the bottom of the account list opens the OAuth device flow | architecture.md | must-have |
| F-224 | interaction | GitHub login uses OAuth device flow: shows a device code + URL, user authenticates in their browser, Prism polls for completion | architecture.md | must-have |
| F-225 | interaction | Switching accounts updates the git remote context and re-lists available repos for that account | architecture.md | must-have |
| F-226 | interaction | Clicking a repo in the workspace switcher opens/clones it as the active workspace | architecture.md | must-have |
| F-227 | data | GitHub OAuth tokens are stored in the system keychain via `keytar`; falls back to encrypted file on Linux | architecture.md | must-have |
| F-228 | data | Multiple accounts can be connected simultaneously; each account's repos are accessible without re-auth | architecture.md | must-have |
| F-229 | data | Account connection state (connected/expired/error) is tracked and shown in the UI | architecture.md | should-have |
| F-230 | color | Each connected account has a unique color-coded indicator (drawn from a preset palette, not random) to distinguish accounts in the workspace switcher | architecture.md | should-have |
| F-231 | behavior | If a token expires, the account shows an "expired" badge and prompts re-auth on next interaction | architecture.md | should-have |
| F-232 | behavior | Workspace switcher shows recently opened workspaces at the top, regardless of account | architecture.md | should-have |

---

## Summary

| Priority | Count |
|----------|-------|
| must-have | 94 |
| should-have | 32 |
| nice-to-have | 1 |
| **Total** | **127** |

### Category Breakdown

| Category | Count |
|----------|-------|
| Layout | 51 |
| Typography | 15 |
| Color | 30 |
| Animation | 8 |
| Interaction | 19 |
| Data | 11 |
| Behavior | 15 |
