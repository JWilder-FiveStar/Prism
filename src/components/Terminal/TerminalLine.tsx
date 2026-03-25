import React from 'react'
import type { TerminalLineType } from '../../stores/terminalStore'

interface TerminalLineProps {
  type: TerminalLineType
  children: React.ReactNode
}

/**
 * TerminalLine — renders a single terminal output line with semantic coloring.
 *
 * Color mapping (F-131, F-132, F-133):
 *   prompt  → --accent
 *   ai      → --ai  (⟩ marker)
 *   output  → --text-secondary
 *   path    → --info with underline
 *   success → --success
 *   warning → --warning
 *   error   → --error
 *
 * Layout (F-021): 2px vertical margin, 20px line-height
 * Typography (F-101): JetBrains Mono 13px, 400 weight
 */
export const TerminalLine: React.FC<TerminalLineProps> = ({ type, children }) => {
  return (
    <div style={lineStyle} data-line-type={type}>
      {/* F-131: Prompt prefix in accent color */}
      {type === 'prompt' && (
        <span style={{ color: 'var(--accent)' }}>{'❯ '}</span>
      )}

      {/* F-132: AI response marker in --ai color */}
      {type === 'ai' && (
        <span style={{ color: 'var(--ai)' }}>{'⟩ '}</span>
      )}

      <span style={contentStyles[type]}>{children}</span>
    </div>
  )
}

/* F-021: 2px vertical margin, 20px line-height */
/* F-101: JetBrains Mono 13px, 400 weight */
const lineStyle: React.CSSProperties = {
  margin: '2px 0', // F-021
  lineHeight: '20px', // F-021
  fontFamily: "'JetBrains Mono', monospace", // F-101
  fontSize: '13px', // F-101
  fontWeight: 400, // F-101
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}

/* Color mapping per line type */
const contentStyles: Record<TerminalLineType, React.CSSProperties> = {
  // F-131: Prompt uses --accent color
  prompt: {
    color: 'var(--text-primary)',
  },
  // F-132: AI response uses --ai color
  ai: {
    color: 'var(--ai)',
  },
  // Output uses --text-secondary
  output: {
    color: 'var(--text-secondary)',
  },
  // F-133: File paths use --info with underline at rgba(56,189,248,0.27)
  path: {
    color: 'var(--info)',
    textDecoration: 'underline',
    textDecorationColor: 'rgba(56,189,248,0.27)', // F-133
    textUnderlineOffset: '2px',
  },
  // Success uses --success
  success: {
    color: 'var(--success)',
  },
  // Warning uses --warning
  warning: {
    color: 'var(--warning)',
  },
  // Error uses --error
  error: {
    color: 'var(--error)',
  },
}
