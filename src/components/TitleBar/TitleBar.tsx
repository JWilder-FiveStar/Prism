import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Settings, Sun, Moon } from 'lucide-react';
import { useThemeStore } from '@/stores/themeStore';

/*
 * F-001: Custom title bar — 32px (Win/Linux), 40px (macOS)
 *        bg-surface, flex, center, 12px h-padding, 8px gap, 1px bottom border subtle
 * F-009: Traffic lights (macOS), nav arrows, workspace pill, action buttons
 * F-010: Workspace pill: 4px 10px padding, 6px radius, 1px border default, 6px gap, 13px 500 weight
 * F-184: Theme toggle switches between dark and light mode globally
 */

// Detect platform for titlebar height — F-001
const isMac = navigator.userAgent.includes('Mac');
const TITLEBAR_HEIGHT = isMac ? 40 : 32;

/* ── Traffic Lights (macOS) ─────────────────────────────────────────── */
// F-009: 10px circles, 6px gap, colors #EF4444 #FBBF24 #22C55E
function TrafficLights() {
  return (
    <div
      className="flex items-center"
      style={{
        gap: '6px',
        WebkitAppRegion: 'no-drag' as unknown as string,
      }}
    >
      {[
        { color: '#EF4444', label: 'Close' },
        { color: '#FBBF24', label: 'Minimize' },
        { color: '#22C55E', label: 'Maximize' },
      ].map(({ color, label }) => (
        <button
          key={label}
          aria-label={label}
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: color,
            border: 'none',
            padding: 0,
            cursor: 'default',
          }}
        />
      ))}
    </div>
  );
}

/* ── Window Controls (Windows/Linux) ────────────────────────────────── */
function WindowControls() {
  return (
    <div
      className="flex items-center"
      style={{
        gap: '2px',
        WebkitAppRegion: 'no-drag' as unknown as string,
        marginLeft: 'auto',
      }}
    >
      {['minimize', 'maximize', 'close'].map((action) => (
        <button
          key={action}
          aria-label={action}
          className="transition-hover"
          style={{
            width: '32px',
            height: TITLEBAR_HEIGHT,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'default',
            fontSize: '10px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor =
              action === 'close' ? '#EF4444' : 'var(--bg-hover)';
            if (action === 'close') e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
        >
          {action === 'minimize' && '─'}
          {action === 'maximize' && '□'}
          {action === 'close' && '✕'}
        </button>
      ))}
    </div>
  );
}

/* ── Workspace Pill ─────────────────────────────────────────────────── */
// F-010: 4px 10px padding, 6px radius, 1px border default, 6px gap, 13px 500 weight
// F-220–F-232: Workspace switcher dropdown
function WorkspacePill() {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <div style={{ position: 'relative' }}>
      <button
        className="transition-hover"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        style={{
          // F-010 exact values
          padding: '4px 10px',
          borderRadius: '6px',
          border: '1px solid var(--border-default)',
          background: 'transparent',
          color: 'var(--text-primary)',
          fontSize: '13px',
          fontWeight: 500,
          fontFamily: 'var(--font-ui)',
          letterSpacing: '-0.01em',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'default',
          WebkitAppRegion: 'no-drag' as unknown as string,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {/* Workspace dot indicator — F-230 */}
        <span
          style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent)',
            flexShrink: 0,
          }}
        />
        <span>Prism</span>
      </button>

      {/* F-220: Workspace switcher dropdown — positioned below pill */}
      {dropdownOpen && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: '4px',
            minWidth: '240px',
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px 0',
            zIndex: 100,
            boxShadow: '0 4px 16px rgba(0,0,0,0.3), 0 1px 4px rgba(0,0,0,0.15)',
          }}
        >
          {/* F-232: Recently opened workspaces at top */}
          <div
            style={{
              padding: '6px 12px 2px',
              fontSize: '10px',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--text-ghost)',
            }}
          >
            Recent
          </div>
          {/* Placeholder workspace entries */}
          {['Prism', 'my-app', 'dotfiles'].map((ws) => (
            <button
              key={ws}
              className="transition-hover"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                padding: '6px 12px',
                border: 'none',
                background: ws === 'Prism' ? 'var(--accent-muted)' : 'transparent',
                color: 'var(--text-primary)',
                fontSize: '13px',
                fontFamily: 'var(--font-ui)',
                cursor: 'default',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => {
                if (ws !== 'Prism') e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
              }}
              onMouseLeave={(e) => {
                if (ws !== 'Prism') e.currentTarget.style.backgroundColor = 'transparent';
              }}
              onClick={() => setDropdownOpen(false)}
            >
              <span
                style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  backgroundColor: ws === 'Prism' ? 'var(--accent)' : 'var(--text-ghost)',
                  flexShrink: 0,
                }}
              />
              {ws}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── TitleBar ───────────────────────────────────────────────────────── */
export default function TitleBar() {
  const { isDark, toggle } = useThemeStore();

  return (
    <header
      style={{
        // F-001: height, bg, flex, center, padding, gap, border
        height: `${TITLEBAR_HEIGHT}px`,
        backgroundColor: 'var(--bg-surface)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 12px',
        gap: '8px',
        borderBottom: '1px solid var(--border-subtle)',
        // Drag region for window movement
        WebkitAppRegion: 'drag' as unknown as string,
        userSelect: 'none',
        flexShrink: 0,
        position: 'relative',
        zIndex: 50,
      }}
    >
      {/* Left section: traffic lights (macOS) or empty space */}
      {isMac && <TrafficLights />}

      {/* F-009: Navigation arrows */}
      <div
        className="flex items-center"
        style={{
          gap: '2px',
          WebkitAppRegion: 'no-drag' as unknown as string,
        }}
      >
        <button
          aria-label="Back"
          className="transition-hover"
          style={{
            // F-009 nav buttons: text-tertiary, 13px, 2px 6px padding
            color: 'var(--text-tertiary)',
            fontSize: '13px',
            padding: '2px 6px',
            background: 'transparent',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
        >
          <ChevronLeft size={16} strokeWidth={1.5} />
        </button>
        <button
          aria-label="Forward"
          className="transition-hover"
          style={{
            color: 'var(--text-tertiary)',
            fontSize: '13px',
            padding: '2px 6px',
            background: 'transparent',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
        >
          <ChevronRight size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* F-010: Workspace pill */}
      <WorkspacePill />

      {/* Spacer to push action buttons right */}
      <div style={{ flex: 1 }} />

      {/* F-009: Action buttons — right side */}
      <div
        className="flex items-center"
        style={{
          gap: '4px',
          WebkitAppRegion: 'no-drag' as unknown as string,
        }}
      >
        {/* F-184: Theme toggle */}
        <button
          aria-label="Toggle theme"
          className="transition-hover"
          onClick={toggle}
          style={{
            // Titlebar actions: 12px JetBrains Mono, 4px 8px padding, 4px radius
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-tertiary)',
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
        >
          {isDark ? <Sun size={14} strokeWidth={1.5} /> : <Moon size={14} strokeWidth={1.5} />}
        </button>

        {/* Settings button */}
        <button
          aria-label="Settings"
          className="transition-hover"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            padding: '4px 8px',
            borderRadius: 'var(--radius-sm)',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-tertiary)',
            cursor: 'default',
            display: 'flex',
            alignItems: 'center',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
            e.currentTarget.style.color = 'var(--text-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = 'var(--text-tertiary)';
          }}
        >
          <Settings size={14} strokeWidth={1.5} />
        </button>
      </div>

      {/* Window controls for Windows/Linux — F-009 */}
      {!isMac && <WindowControls />}
    </header>
  );
}
