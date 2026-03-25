import React, { useState } from 'react'

interface BrowserPanelProps {
  url?: string
  onNavigate?: (url: string) => void
}

/* Nav button component */
const NavButton: React.FC<{
  label: string
  onClick?: () => void
}> = ({ label, onClick }) => {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        /* F-053: Nav buttons 11px, --text-ghost, hover state */
        background: 'none',
        border: 'none',
        fontSize: 11,
        color: hovered ? 'var(--text-secondary)' : 'var(--text-ghost)',
        cursor: 'pointer',
        padding: '0 4px',
        transition: 'color 120ms ease-out', /* F-160 */
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {label}
    </button>
  )
}

export const BrowserPanel: React.FC<BrowserPanelProps> = ({
  url: initialUrl = 'http://localhost:3000',
  onNavigate,
}) => {
  const [url, setUrl] = useState(initialUrl)

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onNavigate?.(url)
  }

  return (
    /* F-052: 42% width (as flex ratio), 1px left border subtle */
    <div
      style={{
        flex: '0 0 42%',
        borderLeft: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      {/* F-053: Address bar 32px, --bg-surface bg */}
      <div
        style={{
          height: 32,
          minHeight: 32,
          background: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '0 8px',
          borderBottom: '1px solid var(--border-subtle)',
          flexShrink: 0,
        }}
      >
        {/* Nav buttons: back, forward, reload */}
        <NavButton label="\u25C0" />
        <NavButton label="\u25B6" />
        <NavButton label="\u21BB" />

        {/* F-053: URL input: 4px radius, 3px 8px pad, 11px JetBrains Mono, --text-secondary, --bg-input bg, 1px --border-subtle border */}
        <form onSubmit={handleUrlSubmit} style={{ flex: 1, display: 'flex' }}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            style={{
              flex: 1,
              borderRadius: 4,
              padding: '3px 8px',
              fontSize: 11,
              fontFamily: "'JetBrains Mono', monospace",
              color: 'var(--text-secondary)',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-subtle)',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
        </form>
      </div>

      {/* Content area: white (#FFFFFF) bg, flex center */}
      <div
        style={{
          flex: 1,
          background: '#FFFFFF',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <span
          style={{
            fontSize: 13,
            color: '#A1A1AA',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          Browser preview
        </span>
      </div>
    </div>
  )
}
