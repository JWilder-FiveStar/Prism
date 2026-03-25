import React from 'react'

interface ResolveBannerProps {
  command: string
  source: string
  variant: 'default' | 'warning'
  suggestions?: string[]
  /** F-173: Callback when user presses Enter (execute) */
  onExecute?: () => void
  /** F-173: Callback when user presses Esc (cancel) */
  onCancel?: () => void
  /** F-173: Callback when user presses Tab (edit command) */
  onEdit?: () => void
}

/**
 * ResolveBanner — shows the resolved command with source explanation.
 *
 * F-040: --bg-surface bg, 1px border rgba(99,102,241,0.2), 8px radius, 10px 14px padding, max-width 380px
 * F-041: Warning variant uses rgba(251,191,36,0.2) border
 * F-042: kbd elements: 1px 4px padding, 3px radius, 1px --border-default border, --bg-elevated bg, 10px JetBrains Mono, --text-tertiary
 * F-162: Entrance: fade in + translateY 4px, 200ms ease-out
 * F-173: Enter to execute, Esc to cancel, Tab to edit
 */
export const ResolveBanner: React.FC<ResolveBannerProps> = ({
  command,
  source,
  variant,
  suggestions,
  onExecute,
  onCancel,
  onEdit,
}) => {
  const isWarning = variant === 'warning'
  const bannerRef = React.useRef<HTMLDivElement>(null)

  // F-173: Keyboard handler — Enter=execute, Esc=cancel, Tab=edit
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && onExecute) {
        e.preventDefault()
        onExecute()
      } else if (e.key === 'Escape' && onCancel) {
        e.preventDefault()
        onCancel()
      } else if (e.key === 'Tab' && onEdit) {
        e.preventDefault()
        onEdit()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onExecute, onCancel, onEdit])

  return (
    <>
      {/* F-162: Entrance animation */}
      <style>{entranceCSS}</style>

      <div
        ref={bannerRef}
        className="resolve-banner"
        style={{
          ...bannerStyle,
          // F-040 / F-041: Border tint based on variant
          borderColor: isWarning
            ? 'rgba(251,191,36,0.2)' // F-041
            : 'rgba(99,102,241,0.2)', // F-040
        }}
        role="alert"
        aria-live="polite"
      >
        {/* Arrow + command */}
        <div style={commandRowStyle}>
          <span
            style={{
              color: isWarning ? 'var(--warning)' : 'var(--accent-hover)',
              marginRight: '8px',
            }}
          >
            {'\u2192'}
          </span>
          <span
            style={{
              ...commandTextStyle,
              color: isWarning ? 'var(--warning)' : 'var(--accent-hover)',
            }}
          >
            {command}
          </span>
        </div>

        {/* Source text — --text-ghost, 11px, 4px top margin */}
        <div style={sourceStyle}>{source}</div>

        {/* Warning variant: list suggestions */}
        {isWarning && suggestions && suggestions.length > 0 && (
          <div style={suggestionsListStyle}>
            {suggestions.map((s, i) => (
              <div key={i} style={suggestionItemStyle}>
                {'• '}{s}
              </div>
            ))}
          </div>
        )}

        {/* F-042: Keyboard hints with kbd elements */}
        {/* F-173: Enter to execute, Esc to cancel, Tab to edit */}
        <div style={hintsStyle}>
          <Kbd>Enter</Kbd>
          <span> to run</span>
          <span style={{ margin: '0 6px' }}>{'\u00B7'}</span>
          <Kbd>Esc</Kbd>
          <span> to cancel</span>
          <span style={{ margin: '0 6px' }}>{'\u00B7'}</span>
          <Kbd>Tab</Kbd>
          <span> to edit</span>
        </div>
      </div>
    </>
  )
}

/**
 * F-042: Inline kbd element styling
 */
const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd style={kbdStyle}>{children}</kbd>
)

/* F-040: Banner container */
const bannerStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-surface)', // F-040
  border: '1px solid', // F-040 (color set dynamically)
  borderRadius: '8px', // F-040
  padding: '10px 14px', // F-040
  maxWidth: '380px', // F-040
}

/* Arrow + command row: JetBrains Mono 13px */
const commandRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
}

const commandTextStyle: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', monospace",
  fontSize: '13px',
  fontWeight: 400,
}

/* Source text: --text-ghost, 11px, 4px top margin */
const sourceStyle: React.CSSProperties = {
  color: 'var(--text-ghost)',
  fontSize: '11px',
  marginTop: '4px',
}

/* Warning suggestions list */
const suggestionsListStyle: React.CSSProperties = {
  marginTop: '6px',
  fontSize: '11px',
  color: 'var(--text-secondary)',
}

const suggestionItemStyle: React.CSSProperties = {
  marginTop: '2px',
}

/* Keyboard hints: --text-ghost, 11px, 6px top margin */
const hintsStyle: React.CSSProperties = {
  color: 'var(--text-ghost)',
  fontSize: '11px',
  marginTop: '6px',
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
}

/* F-042: kbd element styling */
const kbdStyle: React.CSSProperties = {
  padding: '1px 4px', // F-042
  borderRadius: '3px', // F-042
  border: '1px solid var(--border-default)', // F-042
  backgroundColor: 'var(--bg-elevated)', // F-042
  fontFamily: "'JetBrains Mono', monospace", // F-042
  fontSize: '10px', // F-042
  color: 'var(--text-tertiary)', // F-042
  lineHeight: '1.4',
}

/**
 * F-162: Entrance animation — fade in + translateY 4px, 200ms ease-out
 * F-164: Respects prefers-reduced-motion
 */
const entranceCSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes resolve-enter {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .resolve-banner {
    animation: resolve-enter 200ms ease-out; /* F-162 */
  }
}
@media (prefers-reduced-motion: reduce) {
  .resolve-banner {
    animation: none; /* F-164 */
  }
}
`
