import React from 'react'

interface SuggestionItem {
  label: string
  icon?: React.ReactNode
  onClick?: () => void
}

interface SuggestionsBarProps {
  items: SuggestionItem[]
}

/**
 * SuggestionsBar — contextual quick-action pills at the bottom of the terminal.
 *
 * F-022: --bg-surface bg, 1px top border --border-subtle, 6px 12px padding, 6px gap, flex-wrap
 * F-023: Pills have 4px 10px padding, 4px border-radius, 1px --border-subtle border, --text-secondary, 11px font
 * F-160: Hover: border-default, bg-hover, text-primary (120ms ease-out)
 * F-175: Pills are clickable and insert the command into the terminal
 */
export const SuggestionsBar: React.FC<SuggestionsBarProps> = ({ items }) => {
  if (items.length === 0) return null

  return (
    <>
      <style>{hoverCSS}</style>

      <div style={barStyle} role="toolbar" aria-label="Suggested commands">
        {items.map((item, i) => (
          <button
            key={i}
            className="suggestion-pill"
            style={pillStyle}
            onClick={item.onClick}
            type="button"
          >
            {/* Icon slot: small dot before text */}
            {item.icon && <span style={iconSlotStyle}>{item.icon}</span>}
            {!item.icon && <span style={dotStyle} aria-hidden="true" />}
            {item.label}
          </button>
        ))}
      </div>
    </>
  )
}

/* F-022: Bar container */
const barStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-surface)', // F-022
  borderTop: '1px solid var(--border-subtle)', // F-022
  padding: '6px 12px', // F-022
  gap: '6px', // F-022
  display: 'flex',
  flexWrap: 'wrap', // F-022
  alignItems: 'center',
}

/* F-023: Pill styling */
const pillStyle: React.CSSProperties = {
  padding: '4px 10px', // F-023
  borderRadius: '4px', // F-023
  border: '1px solid var(--border-subtle)', // F-023
  color: 'var(--text-secondary)', // F-023
  fontSize: '11px', // F-023
  fontFamily: 'inherit',
  backgroundColor: 'transparent',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px',
  whiteSpace: 'nowrap',
  lineHeight: '1.4',
  /* F-160: Transition handled via CSS class */
  transition:
    'background-color 120ms ease-out, border-color 120ms ease-out, color 120ms ease-out', // F-160
}

/* Small dot before text (default icon) */
const dotStyle: React.CSSProperties = {
  width: '4px',
  height: '4px',
  borderRadius: '50%',
  backgroundColor: 'var(--text-tertiary)',
  flexShrink: 0,
}

/* Icon slot */
const iconSlotStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  fontSize: '12px',
  lineHeight: 1,
}

/**
 * F-160: Hover state — border-default, bg-hover, text-primary (120ms ease-out)
 * F-164: Respects prefers-reduced-motion
 */
const hoverCSS = `
.suggestion-pill:hover {
  border-color: var(--border-default) !important; /* F-160 */
  background-color: var(--bg-hover) !important; /* F-160 */
  color: var(--text-primary) !important; /* F-160 */
}
.suggestion-pill:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
@media (prefers-reduced-motion: reduce) {
  .suggestion-pill {
    transition: none !important; /* F-164 */
  }
}
`
