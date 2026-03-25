import React, { useRef, useEffect } from 'react'
import { useTerminalStore } from '../../stores/terminalStore'
import { TerminalLine } from './TerminalLine'

/**
 * TerminalPanel — main terminal output area.
 *
 * F-020: 12px top padding, 16px horizontal padding
 * F-021: Terminal lines have 2px vertical margin, 20px line-height
 * F-101: JetBrains Mono 13px, 400 weight
 * F-131: Prompt uses --accent color
 * F-132: AI response marker (⟩) uses --ai color
 * F-133: File paths use --info with underline at rgba(56,189,248,0.27)
 * F-163: Cursor blink animation: opacity pulses 1 to 0.4, 1.2s ease-in-out infinite
 * F-164: Respects prefers-reduced-motion
 */
export const TerminalPanel: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const sessions = useTerminalStore((s) => s.sessions)
  const activeSessionId = useTerminalStore((s) => s.activeSessionId)

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  // Auto-scroll to bottom when new lines are added
  useEffect(() => {
    const el = scrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [activeSession?.lines.length])

  return (
    <>
      {/* F-163: Cursor blink keyframes + F-164: reduced-motion guard */}
      <style>{cursorBlinkCSS}</style>

      <div
        ref={scrollRef}
        style={panelStyle}
        data-testid="terminal-panel"
      >
        {activeSession?.lines.map((line) => (
          <TerminalLine key={line.id} type={line.type}>
            {line.content}
          </TerminalLine>
        ))}

        {/* Active cursor indicator */}
        <div style={cursorLineStyle}>
          <span style={promptMarkerStyle}>{'❯ '}</span>
          <span
            style={cursorStyle}
            className="terminal-cursor"
            aria-hidden="true"
          />
        </div>
      </div>
    </>
  )
}

/* F-020: 12px top padding, 16px horizontal padding */
/* Flex column, fills available space, scrollable overflow-y auto */
const panelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
  overflowY: 'auto',
  paddingTop: '12px', // F-020
  paddingLeft: '16px', // F-020
  paddingRight: '16px', // F-020
  paddingBottom: '8px',
  fontFamily: "'JetBrains Mono', monospace", // F-101
  fontSize: '13px', // F-101
  fontWeight: 400, // F-101
  backgroundColor: 'var(--bg-base)',
}

/* Cursor line with prompt marker */
const cursorLineStyle: React.CSSProperties = {
  margin: '2px 0', // F-021
  lineHeight: '20px', // F-021
  display: 'flex',
  alignItems: 'center',
}

/* F-131: Prompt marker in accent color */
const promptMarkerStyle: React.CSSProperties = {
  color: 'var(--accent)', // F-131
}

/* F-163: Cursor block */
const cursorStyle: React.CSSProperties = {
  display: 'inline-block',
  width: '8px',
  height: '16px',
  backgroundColor: 'var(--text-primary)',
}

/**
 * F-163: Cursor blink — opacity pulses between 1 and 0.4 over 1.2s ease-in-out infinite
 * F-164: All animations wrapped in @media (prefers-reduced-motion: no-preference)
 */
const cursorBlinkCSS = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes cursor-blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }
  .terminal-cursor {
    animation: cursor-blink 1.2s ease-in-out infinite; /* F-163 */
  }
}
@media (prefers-reduced-motion: reduce) {
  .terminal-cursor {
    animation: none; /* F-164 */
  }
}
`
