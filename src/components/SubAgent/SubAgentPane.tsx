import React from 'react'

interface SubAgentPaneProps {
  name: string
  model: string
  tools: string[]
  color: string
  children: React.ReactNode
}

export const SubAgentPane: React.FC<SubAgentPaneProps> = ({
  name,
  model,
  tools,
  color = 'var(--info)', /* F-060: default to --info */
  children,
}) => {
  return (
    <div
      data-sub-agent-pane /* F-061: attribute for light-mode CSS selector */
      style={{
        /* F-060: 2px left border --info (using color prop for per-agent color) */
        borderLeft: `2px solid ${color}`,
        /* F-061: Background: dark #0D0D10, light #F5F5F8 */
        background: 'var(--bg-subagent, #0D0D10)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* F-062: Agent header: 11px Inter, 500 weight, 0.02em letter-spacing, --info color, 8px bottom margin, 6px gap, with 6px colored dot */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 12px',
          marginBottom: 8,
          flexShrink: 0,
        }}
      >
        {/* 6px colored dot */}
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: color,
            flexShrink: 0,
          }}
        />

        {/* Agent name */}
        <span
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 500,
            letterSpacing: '0.02em',
            color: color,
          }}
        >
          {name}
        </span>

        {/* Model badge */}
        <span
          style={{
            fontSize: 10,
            background: 'var(--bg-elevated)',
            padding: '1px 5px',
            borderRadius: 3,
            color: 'var(--text-tertiary)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {model}
        </span>

        {/* Tool list */}
        <span
          style={{
            fontSize: 10,
            color: 'var(--text-ghost)',
            fontFamily: "'JetBrains Mono', monospace",
            marginLeft: 'auto',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {tools.join(', ')}
        </span>
      </div>

      {/* Terminal output area (children) */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '0 12px 8px',
        }}
      >
        {children}
      </div>

      {/* F-061/F-140: light mode handled by --bg-subagent in globals.css .light block */}
    </div>
  )
}
