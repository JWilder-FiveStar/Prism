import React from 'react';
import { GitBranch, Zap } from 'lucide-react';

/*
 * F-007: 24px height, 12px h-padding, 12px gap, surface bg, 1px top border subtle
 * F-104: 11px font, text-tertiary
 * F-160: Hover transitions 120ms ease-out
 * F-164: Motion respects prefers-reduced-motion
 */

interface StatusBarItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Custom color override (e.g., --ai, --success) */
  color?: string;
  onClick?: () => void;
}

interface StatusBarProps {
  leftItems?: StatusBarItem[];
  rightItems?: StatusBarItem[];
}

function StatusItem({ item }: { item: StatusBarItem }) {
  return (
    <button
      className="transition-hover"
      onClick={item.onClick}
      style={{
        // F-104: 11px font, text-tertiary
        fontSize: '11px',
        fontFamily: 'var(--font-ui)',
        letterSpacing: '0',
        fontWeight: 400,
        color: item.color || 'var(--text-tertiary)',
        background: 'transparent',
        border: 'none',
        padding: '0 4px',
        cursor: item.onClick ? 'default' : 'default',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        height: '100%',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {item.icon}
      <span>{item.label}</span>
    </button>
  );
}

// Default status items for initial render
const defaultLeftItems: StatusBarItem[] = [
  {
    id: 'branch',
    label: 'main',
    icon: <GitBranch size={12} strokeWidth={1.5} />,
  },
  {
    id: 'sync',
    label: '0↓ 0↑',
  },
];

const defaultRightItems: StatusBarItem[] = [
  {
    id: 'claude-status',
    label: 'Claude: Ready',
    icon: <Zap size={12} strokeWidth={1.5} />,
    // F-129: AI indicator color
    color: 'var(--ai)',
  },
  {
    id: 'line-col',
    label: 'Ln 1, Col 1',
  },
  {
    id: 'encoding',
    label: 'UTF-8',
  },
];

export default function StatusBar({
  leftItems = defaultLeftItems,
  rightItems = defaultRightItems,
}: StatusBarProps) {
  return (
    <footer
      style={{
        // F-007: 24px height, 12px h-padding, 12px gap, surface bg, 1px top border subtle
        height: '24px',
        minHeight: '24px',
        padding: '0 12px',
        gap: '12px',
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        flexShrink: 0,
      }}
    >
      {/* Left-aligned items with gap */}
      <div
        className="flex items-center"
        style={{ gap: '12px' }}
      >
        {leftItems.map((item) => (
          <StatusItem key={item.id} item={item} />
        ))}
      </div>

      {/* Right-aligned items via margin-left: auto */}
      <div
        className="flex items-center"
        style={{ gap: '12px', marginLeft: 'auto' }}
      >
        {rightItems.map((item) => (
          <StatusItem key={item.id} item={item} />
        ))}
      </div>
    </footer>
  );
}
