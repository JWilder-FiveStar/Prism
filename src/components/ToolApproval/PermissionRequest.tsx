import React from 'react'
import { Shield } from 'lucide-react'

interface PermissionRequestProps {
  tool: string
  path: string
  detail: string
  onApprove: () => void
  onDeny: () => void
  onAlwaysAllow: () => void
}

export const PermissionRequest: React.FC<PermissionRequestProps> = ({
  tool,
  path,
  detail,
  onApprove,
  onDeny,
  onAlwaysAllow,
}) => {
  return (
    /* F-075: 8px border-radius, 8px padding, 1px --border-default border, --bg-surface bg */
    <div
      style={{
        borderRadius: 8,
        padding: 8,
        border: '1px solid var(--border-default)',
        background: 'var(--bg-surface)',
      }}
    >
      {/* F-111: Title: 12px, 500 weight, --text-primary */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 8,
        }}
      >
        <Shield size={14} style={{ color: 'var(--accent)' }} />
        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: 'var(--text-primary)',
          }}
        >
          {tool} wants to access
        </span>
      </div>

      {/* Path and detail */}
      <div style={{ marginBottom: 8 }}>
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            color: 'var(--info)',
            marginBottom: 2,
          }}
        >
          {path}
        </div>
        <div
          style={{
            fontSize: 11,
            color: 'var(--text-secondary)',
          }}
        >
          {detail}
        </div>
      </div>

      {/* F-076: Buttons full-width, 4px border-radius, 6px 8px padding, 6px gap */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {/* F-137: Approve: --accent bg, white text, 700 weight */}
        <button
          onClick={onApprove}
          style={{
            width: '100%',
            padding: '6px 8px',
            borderRadius: 4,
            border: 'none',
            background: 'var(--accent)',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: 12,
            fontFamily: 'Inter, sans-serif',
            cursor: 'pointer',
            transition: 'background-color 120ms ease-out', /* F-160 */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--accent-hover)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--accent)'
          }}
        >
          Approve
        </button>

        {/* F-138: Deny: transparent bg, inset 0 0 0 1px --border-default box-shadow */}
        <button
          onClick={onDeny}
          style={{
            width: '100%',
            padding: '6px 8px',
            borderRadius: 4,
            border: 'none',
            background: 'transparent',
            boxShadow: 'inset 0 0 0 1px var(--border-default)',
            color: 'var(--text-primary)',
            fontWeight: 500,
            fontSize: 12,
            fontFamily: 'Inter, sans-serif',
            cursor: 'pointer',
            transition: 'background-color 120ms ease-out', /* F-160 */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--bg-hover)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent'
          }}
        >
          Deny
        </button>

        {/* "Always allow" button: transparent bg, inset 1px --border-subtle, 400 weight, --text-tertiary */}
        <button
          onClick={onAlwaysAllow}
          style={{
            width: '100%',
            padding: '6px 8px',
            borderRadius: 4,
            border: 'none',
            background: 'transparent',
            boxShadow: 'inset 0 0 0 1px var(--border-subtle)',
            color: 'var(--text-tertiary)',
            fontWeight: 400,
            fontSize: 12,
            fontFamily: 'Inter, sans-serif',
            cursor: 'pointer',
            transition: 'color 120ms ease-out', /* F-160 */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          Always allow
        </button>
      </div>
    </div>
  )
}
