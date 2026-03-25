import React, { useState } from 'react'
import { FileText, Edit, Terminal, Eye } from 'lucide-react'

type ToolIcon = 'read' | 'write' | 'edit' | 'bash'
type ToolStatus = 'completed' | 'pending' | 'running'

interface ToolCallCardProps {
  name: string
  path: string
  status: ToolStatus
  content: string
  statusDetail?: string
  icon: ToolIcon
}

const iconMap: Record<ToolIcon, React.ReactNode> = {
  read: <Eye size={16} />,
  write: <FileText size={16} />,
  edit: <Edit size={16} />,
  bash: <Terminal size={16} />,
}

export const ToolCallCard: React.FC<ToolCallCardProps> = ({
  name,
  path,
  status,
  content,
  statusDetail,
  icon,
}) => {
  // F-176: Show more/less toggles expanded class
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      style={{
        /* F-070: 1px border, 5px border-radius, overflow hidden */
        border: `1px solid var(${status === 'pending' ? '--accent' : '--border-default'})`, /* F-074: Pending variant uses --accent */
        borderRadius: 5,
        overflow: 'hidden',
      }}
    >
      {/* F-071: Header: 8px 12px padding, --bg-surface bg, flex, center, 8px gap */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          background: 'var(--bg-surface)',
        }}
      >
        {/* Icon 16px */}
        <span style={{ display: 'flex', color: 'var(--text-secondary)' }}>
          {iconMap[icon]}
        </span>

        {/* F-108: Tool name: 12px, font-weight 700 */}
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--text-primary)',
          }}
        >
          {name}
        </span>

        {/* F-109: Tool path: JetBrains Mono 11px, --info color */}
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: 'var(--info)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {path}
        </span>

        {/* Status indicator */}
        <span style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto', flexShrink: 0 }}>
          {/* F-167: Pending status dot pulses (1.2s ease-in-out infinite opacity 1<->0.4) */}
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background:
                status === 'completed'
                  ? 'var(--success)'
                  : status === 'pending'
                    ? 'var(--accent)'
                    : 'var(--warning)',
              animation:
                status === 'pending'
                  ? 'prism-pulse 1.2s ease-in-out infinite'
                  : undefined,
            }}
          />
          {statusDetail && (
            <span
              style={{
                fontSize: 11,
                color: 'var(--text-tertiary)',
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {statusDetail}
            </span>
          )}
        </span>
      </div>

      {/* F-072: Body: max-height 80px, mask-image gradient, JetBrains Mono 11px */}
      {content && (
        <div
          style={{
            /* F-072: 8px 12px padding, --bg-base bg, pre-wrap, break-word, 18px line-height */
            padding: '8px 12px',
            background: 'var(--bg-base)',
            /* F-110: Body text: JetBrains Mono 11px, --text-secondary */
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: 'var(--text-secondary)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            lineHeight: '18px',
            /* F-072: max-height 80px with mask gradient (black 50px, transparent 80px) */
            /* F-176: expanded removes mask and max-height */
            maxHeight: expanded ? 'none' : 80,
            overflow: 'hidden',
            maskImage: expanded
              ? 'none'
              : 'linear-gradient(to bottom, black 50px, transparent 80px)',
            WebkitMaskImage: expanded
              ? 'none'
              : 'linear-gradient(to bottom, black 50px, transparent 80px)',
          }}
        >
          {content}
        </div>
      )}

      {/* F-073: Expand toggle: 4px 12px padding, 11px font, 1px top border subtle */}
      {content && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            display: 'block',
            width: '100%',
            padding: '4px 12px',
            fontSize: 11,
            fontFamily: 'Inter, sans-serif',
            background: 'none',
            borderLeft: 'none',
            borderRight: 'none',
            borderBottom: 'none',
            /* F-073: 1px top border subtle */
            borderTop: '1px solid var(--border-subtle)',
            /* F-073: --text-tertiary, hover -> --text-secondary */
            color: 'var(--text-tertiary)',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'color 120ms ease-out', /* F-160 */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          {/* F-176: Show more/less toggle */}
          {expanded ? 'Show less' : 'Show more'}
        </button>
      )}

      {/* F-167: Keyframe animation injected via style tag */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes prism-pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
        }
      `}</style>
    </div>
  )
}
