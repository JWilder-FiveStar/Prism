import React, { useRef, useEffect, useState, useCallback } from 'react'

export interface AutocompleteItem {
  type: 'group' | 'item'
  label: string
  flag?: string
  desc?: string
  selected?: boolean
}

interface AutocompleteOverlayProps {
  items: AutocompleteItem[]
  visible: boolean
  onSelect: (flag: string) => void
  onDismiss: () => void
}

/**
 * AutocompleteOverlay — floating overlay for CLI flag & slash-command completion.
 *
 * F-030: --bg-elevated bg, 1px --border-default border, 8px radius, 8px top/bottom padding, max-width 420px
 * F-031: 28px left margin (indent from prompt), 8px top margin
 * F-032: box-shadow: 0 4px 16px rgba(0,0,0,0.3), 0 1px 4px rgba(0,0,0,0.15)
 * F-033: Items have 4px 12px padding, 12px gap between flag and description
 * F-034: Group headers have 6px 12px 2px padding
 * F-105: Groups: 10px, 500 weight, uppercase, 0.04em letter-spacing, --text-ghost
 * F-106: Flags: JetBrains Mono 12px, --accent-hover, min-width 200px
 * F-107: Descriptions: 12px, --text-tertiary (normal) / --text-secondary (selected)
 * F-134: Selected item: --accent-muted background, --text-primary text
 * F-162: Entrance animation: fade in + translateY 4px, 200ms ease-out
 * F-174: Keyboard nav: Up/Down arrows, Enter/Tab to select, Esc to dismiss
 */
export const AutocompleteOverlay: React.FC<AutocompleteOverlayProps> = ({
  items,
  visible,
  onSelect,
  onDismiss,
}) => {
  const overlayRef = useRef<HTMLDivElement>(null)

  // Track the index of the selected item for keyboard navigation
  const selectableItems = items.filter((i) => i.type === 'item')
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Reset selection when items change
  useEffect(() => {
    setSelectedIndex(0)
  }, [items.length])

  // F-174: Keyboard navigation
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!visible) return

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev < selectableItems.length - 1 ? prev + 1 : 0
          )
          break
        }
        case 'ArrowUp': {
          e.preventDefault()
          setSelectedIndex((prev) =>
            prev > 0 ? prev - 1 : selectableItems.length - 1
          )
          break
        }
        case 'Enter':
        case 'Tab': {
          e.preventDefault()
          const selected = selectableItems[selectedIndex]
          if (selected?.flag) {
            onSelect(selected.flag)
          }
          break
        }
        case 'Escape': {
          e.preventDefault()
          onDismiss()
          break
        }
      }
    },
    [visible, selectableItems, selectedIndex, onSelect, onDismiss]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  if (!visible) return null

  // Find the currently selected item to check for danger warning
  const currentSelected = selectableItems[selectedIndex]
  const showDangerWarning =
    currentSelected?.flag?.toLowerCase().includes('dangerous') ||
    currentSelected?.desc?.toLowerCase().includes('dangerous')

  // Track selectable item index for highlighting
  let selectableIdx = -1

  return (
    <>
      {/* F-162: Entrance animation */}
      <style>{entranceCSS}</style>

      <div
        ref={overlayRef}
        className="autocomplete-overlay"
        style={overlayStyle}
        role="listbox"
        aria-label="Autocomplete suggestions"
      >
        {items.map((item, i) => {
          if (item.type === 'group') {
            return (
              <div key={`group-${i}`} style={groupHeaderStyle}>
                {/* F-105: Group header styling */}
                {item.label}
              </div>
            )
          }

          selectableIdx++
          const isSelected = selectableIdx === selectedIndex

          return (
            <div
              key={`item-${i}`}
              style={{
                ...itemStyle,
                // F-134: Selected item background
                ...(isSelected ? selectedItemStyle : {}),
              }}
              role="option"
              aria-selected={isSelected}
              onClick={() => item.flag && onSelect(item.flag)}
              onMouseEnter={() => {
                // Find the selectable index for this item
                let idx = 0
                for (let j = 0; j < i; j++) {
                  if (items[j].type === 'item') idx++
                }
                setSelectedIndex(idx)
              }}
            >
              {/* F-106: Flag in monospace */}
              <span style={flagStyle}>{item.flag}</span>

              {/* F-107: Description with selected/normal color */}
              <span
                style={{
                  ...descStyle,
                  color: isSelected
                    ? 'var(--text-secondary)' // F-107: selected
                    : 'var(--text-tertiary)', // F-107: normal
                }}
              >
                {item.desc}
              </span>
            </div>
          )
        })}

        {/* Warning footer for dangerous flags */}
        {showDangerWarning && (
          <div style={warningFooterStyle}>
            {currentSelected?.desc ||
              'This flag skips safety checks. Use with caution.'}
          </div>
        )}
      </div>
    </>
  )
}

/* F-030: Overlay container */
const overlayStyle: React.CSSProperties = {
  backgroundColor: 'var(--bg-elevated)', // F-030
  border: '1px solid var(--border-default)', // F-030
  borderRadius: '8px', // F-030
  paddingTop: '8px', // F-030
  paddingBottom: '8px', // F-030
  maxWidth: '420px', // F-030
  marginLeft: '28px', // F-031
  marginTop: '8px', // F-031
  boxShadow:
    '0 4px 16px rgba(0,0,0,0.3), 0 1px 4px rgba(0,0,0,0.15)', // F-032
  position: 'relative',
  zIndex: 100,
}

/* F-034: Group headers: 6px 12px 2px padding */
/* F-105: 10px, 500 weight, uppercase, 0.04em letter-spacing, --text-ghost */
const groupHeaderStyle: React.CSSProperties = {
  padding: '6px 12px 2px', // F-034
  fontSize: '10px', // F-105
  fontWeight: 500, // F-105
  textTransform: 'uppercase', // F-105
  letterSpacing: '0.04em', // F-105
  color: 'var(--text-ghost)', // F-105
  userSelect: 'none',
}

/* F-033: Items have 4px 12px padding, 12px gap */
const itemStyle: React.CSSProperties = {
  padding: '4px 12px', // F-033
  display: 'flex',
  alignItems: 'baseline',
  gap: '12px', // F-033
  cursor: 'pointer',
  transition: 'background-color 120ms ease-out', // F-160
}

/* F-134: Selected item — accent-muted bg, text-primary text */
const selectedItemStyle: React.CSSProperties = {
  backgroundColor: 'var(--accent-muted)', // F-134
  color: 'var(--text-primary)', // F-134
}

/* F-106: Flags — JetBrains Mono 12px, --accent-hover, min-width 200px */
const flagStyle: React.CSSProperties = {
  fontFamily: "'JetBrains Mono', monospace", // F-106
  fontSize: '12px', // F-106
  color: 'var(--accent-hover)', // F-106
  minWidth: '200px', // F-106
  flexShrink: 0,
}

/* F-107: Descriptions — 12px */
const descStyle: React.CSSProperties = {
  fontSize: '12px', // F-107
}

/* Warning footer for dangerous flags */
const warningFooterStyle: React.CSSProperties = {
  color: 'var(--warning)',
  borderTop: '1px solid var(--border-subtle)',
  padding: '6px 12px 4px',
  fontSize: '11px',
}

/**
 * F-162: Entrance animation — fade in + translateY 4px, 200ms ease-out
 * F-164: Respects prefers-reduced-motion
 */
const entranceCSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes autocomplete-enter {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  .autocomplete-overlay {
    animation: autocomplete-enter 200ms ease-out; /* F-162 */
  }
}
@media (prefers-reduced-motion: reduce) {
  .autocomplete-overlay {
    animation: none; /* F-164 */
  }
}
`
