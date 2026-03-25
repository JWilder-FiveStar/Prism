import React from 'react';
import { FileText, Search, Terminal, GitBranch, Zap } from 'lucide-react';
import { useLayoutStore, type SidebarPanel } from '@/stores/layoutStore';

/*
 * F-002: 48px width (collapsed)
 * F-003: flex column, center, 8px top/bottom padding, 2px gap
 * F-004: Icons 36x36, 6px radius
 * F-005: Active icon has 2px accent left indicator, 8px inset from top/bottom
 * F-160: Hover transitions 120ms ease-out
 * F-164: Motion respects prefers-reduced-motion
 * F-170: Click toggles active panel; clicking active icon collapses sidebar
 */

interface SidebarItem {
  id: SidebarPanel;
  icon: typeof FileText;
  label: string;
}

const topItems: SidebarItem[] = [
  { id: 'files', icon: FileText, label: 'Files' },
  { id: 'search', icon: Search, label: 'Search' },
  { id: 'terminal', icon: Terminal, label: 'Terminal' },
  { id: 'git', icon: GitBranch, label: 'Git' },
];

// F-005: Claude icon pushed to bottom via spacer
const bottomItems: SidebarItem[] = [
  { id: 'claude', icon: Zap, label: 'Claude' },
];

function SidebarIcon({
  item,
  isActive,
  onClick,
}: {
  item: SidebarItem;
  isActive: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;

  return (
    <button
      aria-label={item.label}
      title={item.label}
      onClick={onClick}
      className="transition-hover"
      style={{
        // F-004: 36x36px touch targets with 6px border-radius
        width: '36px',
        height: '36px',
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: 'none',
        background: isActive ? 'var(--bg-hover)' : 'transparent',
        color: isActive ? 'var(--text-primary)' : 'var(--text-tertiary)',
        cursor: 'default',
        position: 'relative',
        padding: 0,
      }}
      onMouseEnter={(e) => {
        // F-160: Hover: text-secondary color, bg-hover background
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          e.currentTarget.style.color = 'var(--text-secondary)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = 'var(--text-tertiary)';
        }
      }}
    >
      {/* F-005: Active indicator — 2px wide accent bar, 8px inset top/bottom */}
      {isActive && (
        <span
          style={{
            position: 'absolute',
            left: '-6px', /* positioned at sidebar left edge (centered icon in 48px: (48-36)/2 = 6px margin) */
            top: '8px',
            bottom: '8px',
            width: '2px',
            backgroundColor: 'var(--accent)',
            borderRadius: '1px',
          }}
        />
      )}
      {/* Lucide icons: 18px, stroke-width 1.5 (from design-tokens.md Iconography) */}
      <Icon size={18} strokeWidth={1.5} />
    </button>
  );
}

export default function Sidebar() {
  const { activePanel, sidebarExpanded, setActivePanel } = useLayoutStore();

  return (
    <nav
      className="transition-panel"
      style={{
        // F-002: 48px collapsed, 240px expanded
        width: sidebarExpanded ? '240px' : '48px',
        minWidth: sidebarExpanded ? '240px' : '48px',
        // F-003: flex column, center, 8px top/bottom padding
        display: 'flex',
        flexDirection: 'column',
        alignItems: sidebarExpanded ? 'stretch' : 'center',
        padding: '8px 0',
        // F-003: 2px gap
        gap: '2px',
        backgroundColor: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-subtle)',
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* Top icons: Files, Search, Terminal, Git */}
      {topItems.map((item) => (
        <SidebarIcon
          key={item.id}
          item={item}
          isActive={activePanel === item.id}
          onClick={() => setActivePanel(item.id)}
        />
      ))}

      {/* Spacer pushes Claude icon to bottom — per spec */}
      <div style={{ flex: 1 }} />

      {/* Bottom icons: Claude */}
      {bottomItems.map((item) => (
        <SidebarIcon
          key={item.id}
          item={item}
          isActive={activePanel === item.id}
          onClick={() => setActivePanel(item.id)}
        />
      ))}
    </nav>
  );
}
