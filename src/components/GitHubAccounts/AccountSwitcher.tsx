import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import type { GitHubAccount } from '../../stores/workspaceStore'

interface AccountSwitcherProps {
  accounts: GitHubAccount[]
  activeAccountId: string
  onSelectAccount: (id: string) => void
  onAddAccount: () => void
}

/* F-222: Avatar: 24px circle, colored background, white initial letter, 11px 600 weight */
const AccountAvatar: React.FC<{ username: string; color: string }> = ({
  username,
  color,
}) => (
  <div
    style={{
      width: 24,
      height: 24,
      borderRadius: '50%',
      background: color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <span
      style={{
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: 600,
        fontFamily: 'Inter, sans-serif',
        textTransform: 'uppercase',
      }}
    >
      {username.charAt(0)}
    </span>
  </div>
)

export const AccountSwitcher: React.FC<AccountSwitcherProps> = ({
  accounts,
  activeAccountId,
  onSelectAccount,
  onAddAccount,
}) => {
  return (
    /* F-221: Sidebar panel showing connected GitHub accounts with color-coded indicators */
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        padding: '8px 0',
      }}
    >
      {accounts.map((account) => {
        const isActive = account.id === activeAccountId

        return (
          <AccountRow
            key={account.id}
            account={account}
            isActive={isActive}
            onSelect={() => onSelectAccount(account.id)}
          />
        )
      })}

      {/* F-223: "Add account" button at bottom with dashed circle icon */}
      <button
        onClick={onAddAccount}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 12px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--text-tertiary)',
          fontSize: 12,
          fontFamily: 'Inter, sans-serif',
          transition: 'color 120ms ease-out', /* F-160 */
          marginTop: 4,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-tertiary)'
        }}
      >
        {/* Dashed circle icon */}
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            border: '1px dashed var(--border-default)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Plus size={12} />
        </div>
        <span>Add account</span>
      </button>
    </div>
  )
}

/* Individual account row */
const AccountRow: React.FC<{
  account: GitHubAccount
  isActive: boolean
  onSelect: () => void
}> = ({ account, isActive, onSelect }) => {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 12px',
        background: isActive ? 'var(--accent-muted)' : hovered ? 'var(--bg-hover)' : 'transparent',
        border: 'none',
        cursor: 'pointer',
        transition: 'background-color 120ms ease-out', /* F-160 */
        width: '100%',
        textAlign: 'left',
      }}
    >
      {/* F-222: Avatar */}
      <AccountAvatar username={account.username} color={account.color} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: 'var(--text-primary)',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {account.username}
        </div>

        {/* F-231: Expired accounts show "Token expired - click to re-auth" in --warning */}
        {account.status === 'expired' && (
          <div
            style={{
              fontSize: 10,
              color: 'var(--warning)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Token expired · click to re-auth
          </div>
        )}
      </div>

      {/* F-229: Status dot: connected (--success), expired (--warning) */}
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background:
            account.status === 'connected'
              ? 'var(--success)'
              : account.status === 'expired'
                ? 'var(--warning)'
                : 'var(--error)',
          flexShrink: 0,
        }}
      />
    </button>
  )
}
