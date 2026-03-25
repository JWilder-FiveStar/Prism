import React, { useState, useRef } from 'react'
import { Zap } from 'lucide-react'
import type { PermissionMode } from '../../stores/terminalStore'

/* F-139: Mode indicator component */
interface ModeIndicatorProps {
  mode: PermissionMode
}

const modeConfig: Record<PermissionMode, { color: string; bg: string; label: string }> = {
  default: {
    color: 'var(--ai)',
    bg: 'transparent',
    label: 'Default',
  },
  plan: {
    color: 'var(--info)',
    bg: 'rgba(56,189,248,0.1)',
    label: 'Plan',
  },
  'accept-edits': {
    color: 'var(--warning)',
    bg: 'rgba(251,191,36,0.1)',
    label: 'Accept Edits',
  },
  bypass: {
    color: 'var(--error)',
    bg: 'rgba(239,68,68,0.1)',
    label: 'Bypass',
  },
}

const ModeIndicator: React.FC<ModeIndicatorProps> = ({ mode }) => {
  const config = modeConfig[mode]

  return (
    /* F-139: Dot (6px circle in currentColor) + label text, 11px, 2px 6px padding, 4px radius */
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '2px 6px',
        borderRadius: 4,
        fontSize: 11,
        color: config.color,
        background: config.bg,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'currentColor',
          flexShrink: 0,
        }}
      />
      {config.label}
    </span>
  )
}

/* Chat message types */
interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

interface ChatPanelProps {
  messages?: ChatMessage[]
  mode?: PermissionMode
  model?: string
  onSendMessage?: (message: string) => void
}

/* F-113: Inline code renderer: JetBrains Mono 11px, --bg-elevated bg, 1px 4px padding, 3px radius */
const renderMessageContent = (content: string, role: 'user' | 'assistant') => {
  if (role === 'user') return content

  // Simple inline code rendering for assistant messages
  const parts = content.split(/(`[^`]+`)/)
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={i}
          style={{
            /* F-113 */
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            background: 'var(--bg-elevated)',
            padding: '1px 4px',
            borderRadius: 3,
          }}
        >
          {part.slice(1, -1)}
        </code>
      )
    }
    return <span key={i}>{part}</span>
  })
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages = [],
  mode = 'default',
  model = 'Claude Opus 4',
  onSendMessage,
}) => {
  const [inputValue, setInputValue] = useState('')
  const [inputFocused, setInputFocused] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim() && onSendMessage) {
      onSendMessage(inputValue.trim())
      setInputValue('')
    }
  }

  return (
    /* F-090: 380px width, 1px right border subtle */
    <div
      style={{
        width: 380,
        minWidth: 380,
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative',
        background: 'var(--bg-base)',
      }}
    >
      {/* F-091: Header: 8px 12px padding, 1px bottom border, --bg-surface bg */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          flexShrink: 0,
        }}
      >
        {/* Claude icon (Zap from lucide) */}
        <Zap size={14} style={{ color: 'var(--ai)' }} />

        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: 'var(--text-primary)',
          }}
        >
          Chat
        </span>

        {/* F-091: Model badge: 11px, --bg-elevated bg, 2px 6px pad, 4px radius */}
        <span
          style={{
            fontSize: 11,
            background: 'var(--bg-elevated)',
            padding: '2px 6px',
            borderRadius: 4,
            color: 'var(--text-secondary)',
          }}
        >
          {model}
        </span>

        <span style={{ marginLeft: 'auto' }}>
          <ModeIndicator mode={mode} />
        </span>
      </div>

      {/* F-092: Messages: 16px padding, flex column, 8px v-padding per message */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              padding: '8px 0', /* F-092: 8px v-padding per message */
            }}
          >
            {msg.role === 'user' ? (
              /* F-093: User messages: inline-block, 1px --border-default border, 6px radius, --bg-input bg, 4px 8px padding, 13px, pre-wrap */
              <div
                style={{
                  display: 'inline-block',
                  border: '1px solid var(--border-default)',
                  borderRadius: 6,
                  background: 'var(--bg-input)',
                  padding: '4px 8px',
                  fontSize: 13,
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                  maxWidth: '100%',
                  alignSelf: 'flex-end',
                }}
              >
                {msg.content}
              </div>
            ) : (
              /* F-112: Assistant text: 13px, --text-primary, 1.6 line-height */
              <div
                style={{
                  fontSize: 13,
                  color: 'var(--text-primary)',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {renderMessageContent(msg.content, msg.role)}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* F-094: Gradient overlay: 80px, transparent to --bg-base, pointer-events none, z-index 2, absolute bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 80,
          background: 'linear-gradient(to bottom, transparent, var(--bg-base))',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      />

      {/* F-095: Input absolute: bottom 12px, left/right 12px, z-index 20 */}
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          right: 12,
          zIndex: 20,
        }}
      >
        <form onSubmit={handleSubmit}>
          {/* F-096: Input: 8px 12px padding, --bg-elevated bg, 1px --border-default border, 8px radius */}
          {/* F-141: Input focus: --accent border, 0 0 0 1px --accent box-shadow */}
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder="Ask Claude..."
            style={{
              width: '100%',
              padding: '8px 12px',
              background: 'var(--bg-elevated)',
              border: `1px solid ${inputFocused ? 'var(--accent)' : 'var(--border-default)'}`,
              borderRadius: 8,
              color: 'var(--text-primary)',
              fontSize: 13,
              fontFamily: 'Inter, sans-serif',
              outline: 'none',
              boxShadow: inputFocused ? '0 0 0 1px var(--accent)' : 'none',
              transition: 'border-color 120ms ease-out, box-shadow 120ms ease-out', /* F-160 */
              boxSizing: 'border-box',
            }}
          />
        </form>

        {/* F-097: Hint below input: 10px, --text-ghost, space-between */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: 4,
            fontSize: 10,
            color: 'var(--text-ghost)',
          }}
        >
          <span>@ to mention · / for commands</span>
          <span>Enter to send</span>
        </div>
      </div>
    </div>
  )
}
