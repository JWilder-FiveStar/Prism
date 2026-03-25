# Prism Design Tokens

## Philosophy

Linear/Raycast school: restrained color, thin borders, flat fills, purposeful motion. Typography and opacity differences create hierarchy, not size jumps. No gradients. No shadows except functional focus rings.

## Color System — Dark Mode (Default)

### Surfaces (darkest → lightest)
| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-base` | `#09090B` | App background, deepest layer |
| `--bg-surface` | `#111113` | Panel backgrounds, sidebars, tab bar |
| `--bg-elevated` | `#18181B` | Cards, dropdowns, tooltips, autocomplete |
| `--bg-hover` | `#1F1F23` | Hover state for list items, buttons |
| `--bg-active` | `#27272A` | Active/selected state, pressed buttons |
| `--bg-input` | `#0F0F12` | Input fields, search bars, terminal bg |

### Borders
| Token | Value | Usage |
|-------|-------|-------|
| `--border-subtle` | `rgba(255,255,255,0.06)` | Panel dividers, inactive borders |
| `--border-default` | `rgba(255,255,255,0.10)` | Card borders, input borders |
| `--border-strong` | `rgba(255,255,255,0.16)` | Hover borders, focus rings |

### Text
| Token | Hex | Usage |
|-------|-----|-------|
| `--text-primary` | `#FAFAFA` | Headings, primary content, active tabs |
| `--text-secondary` | `#A1A1AA` | Labels, descriptions, terminal output |
| `--text-tertiary` | `#63636E` | Placeholders, disabled text, hints |
| `--text-ghost` | `#3F3F46` | Line numbers, decorative text |

### Accent
| Token | Hex | Usage |
|-------|-----|-------|
| `--accent` | `#6366F1` | Active tabs, primary buttons, links |
| `--accent-hover` | `#818CF8` | Hovered accent elements |
| `--accent-muted` | `rgba(99,102,241,0.12)` | Selected item backgrounds, badges |
| `--accent-subtle` | `rgba(99,102,241,0.06)` | Very faint accent wash |

### Semantic
| Token | Hex | Usage |
|-------|-----|-------|
| `--success` | `#22C55E` | Git added, success states |
| `--warning` | `#FBBF24` | Git modified, warnings |
| `--error` | `#EF4444` | Git deleted, errors, conflicts |
| `--info` | `#38BDF8` | Informational, links in terminal |
| `--ai-indicator` | `#A78BFA` | Claude activity, AI-generated badges |

## Color System — Light Mode

### Surfaces
| Token | Hex |
|-------|-----|
| `--bg-base` | `#FFFFFF` |
| `--bg-surface` | `#F8F8FA` |
| `--bg-elevated` | `#F0F0F3` |
| `--bg-hover` | `#EBEBEF` |
| `--bg-active` | `#E4E4E8` |
| `--bg-input` | `#FFFFFF` |

### Borders
| Token | Value |
|-------|-------|
| `--border-subtle` | `rgba(0,0,0,0.06)` |
| `--border-default` | `rgba(0,0,0,0.10)` |
| `--border-strong` | `rgba(0,0,0,0.18)` |

### Text
| Token | Hex |
|-------|-----|
| `--text-primary` | `#111113` |
| `--text-secondary` | `#63636E` |
| `--text-tertiary` | `#9D9DA6` |
| `--text-ghost` | `#C8C8CE` |

### Accent
| Token | Hex |
|-------|-----|
| `--accent` | `#4F46E5` |
| `--accent-hover` | `#6366F1` |
| `--accent-muted` | `rgba(79,70,229,0.08)` |
| `--accent-subtle` | `rgba(79,70,229,0.04)` |

### Semantic
| Token | Hex |
|-------|-----|
| `--success` | `#16A34A` |
| `--warning` | `#D97706` |
| `--error` | `#DC2626` |
| `--info` | `#2563EB` |
| `--ai-indicator` | `#7C3AED` |

## Editor Syntax Theme

### Dark Mode
| Scope | Hex | Example |
|-------|-----|---------|
| Background | `#09090B` | — |
| Foreground | `#FAFAFA` | variable names |
| Comments | `#4B5563` | `// comment` |
| Strings | `#34D399` | `"hello"` |
| Keywords | `#A5B4FC` | `const`, `return`, `if` |
| Functions | `#7DD3FC` | `useState`, `fetch` |
| Numbers | `#FCD34D` | `42`, `3.14` |
| Types | `#C4B5FD` | `string`, `AppProps` |
| Operators | `#A1A1AA` | `=`, `=>`, `+` |
| Punctuation | `#63636E` | `{`, `}`, `;` |

### Light Mode
| Scope | Hex |
|-------|-----|
| Background | `#FFFFFF` |
| Foreground | `#111113` |
| Comments | `#9CA3AF` |
| Strings | `#059669` |
| Keywords | `#4338CA` |
| Functions | `#2563EB` |
| Numbers | `#B45309` |
| Types | `#7C3AED` |
| Operators | `#63636E` |
| Punctuation | `#9D9DA6` |

## Typography

| Role | Font | Size | Weight | Tracking |
|------|------|------|--------|----------|
| UI Labels | Inter | 13px | 400 | -0.01em |
| UI Labels (emphasis) | Inter | 13px | 500 | -0.01em |
| Panel Headers | Inter | 12px | 500 | 0.02em uppercase |
| Tab Labels | Inter | 13px | 400 / 500 active | -0.01em |
| Command Palette Input | Inter | 15px | 400 | -0.01em |
| Command Palette Items | Inter | 14px | 400 | -0.01em |
| Status Bar | Inter | 12px | 400 | 0 |
| Editor / Terminal | JetBrains Mono | 14px | 400 | 0 |
| Workspace Name | Inter | 14px | 600 | -0.02em |

## Spacing

Base unit: 4px. Scale: 4, 8, 12, 16, 20, 24, 32, 40, 48.

| Element | Value |
|---------|-------|
| Sidebar width (collapsed) | 48px |
| Sidebar width (expanded) | 240px |
| Title bar height (macOS) | 40px |
| Title bar height (Win/Linux) | 32px |
| Tab bar height | 36px |
| Status bar height | 24px |
| List item height | 32px |
| Panel internal padding | 12px |
| Icon padding in sidebar | 12px |
| Command palette width | 560px |

## Border Radius

| Context | Value |
|---------|-------|
| Buttons, inputs, badges | 6px |
| Cards, panels, dropdowns | 8px |
| Modals | 12px |
| Circular (avatar, dots) | 50% |

## Iconography

Lucide icons throughout. Defaults: 18px, stroke-width 1.5px. Compact contexts (status bar, tree items): 16px. All icons use `currentColor` — they inherit text color from their container.

## Motion

- Duration: 120-200ms
- Easing: `ease-out` for entrances, `ease-in` for exits
- Panel transitions: 200ms ease-out on grid-template changes
- Hover states: 120ms ease-out on background-color and border-color
- No bouncing. No overshooting. No spring physics.
- All animations wrapped in `@media (prefers-reduced-motion: no-preference)`

## Component Patterns

### Autocomplete Overlay
- Background: `--bg-elevated`
- Border: `--border-default`
- Radius: 8px
- Selected item: `--accent-muted` background
- Group headers: 10px uppercase, `--text-ghost` color
- Items: 12px, `--text-secondary`, selected items → `--text-primary`

### Toast Notifications
- Background: `--bg-elevated`
- Border: `--border-default`
- Radius: 8px
- Position: bottom-right, 16px from edges
- Enter: slide up 12px + fade in, 200ms
- Exit: fade out, 150ms
- Auto-dismiss: 5 seconds

### Suggestions Bar
- Background: `--bg-surface`
- Top border: `--border-subtle`
- Pill style: `--bg-hover` background, `--border-subtle` border, 4px radius
- Text: 11px, `--text-secondary`
- Shortcut keys: `--text-ghost`

### Status Bar
- Height: 24px
- Background: `--bg-surface`
- Top border: `--border-subtle`
- Text: 12px, `--text-tertiary`
- Active items (Claude, branch): `--text-secondary` or semantic color
- Items separated by 12px gap
