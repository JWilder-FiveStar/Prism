import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import type { GitHubAccount, Workspace } from '../../stores/workspaceStore'

interface WorkspaceDropdownProps {
  accounts: GitHubAccount[]
  workspaces: Workspace[]
  activeWorkspaceId: string
  recentWorkspaceIds?: string[]
  onSelectWorkspace: (workspaceId: string) => void
  onAddAccount: () => void
}

/* F-222: Avatar: 24px circle, colored background, white initial letter */
const AccountAvatar: React.FC<{ letter: string; color: string; size?: number }> = ({
  letter,
  color,
  size = 20,
}) => (
  <div
    style={{
      width: size,
      height: size,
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
        fontSize: size * 0.45,
        fontWeight: 600,
        fontFamily: 'Inter, sans-serif',
        textTransform: 'uppercase',
      }}
    >
      {letter}
    </span>
  </div>
)

export const WorkspaceDropdown: React.FC<WorkspaceDropdownProps> = ({
  accounts,
  workspaces,
  activeWorkspaceId,
  recentWorkspaceIds = [],
  onSelectWorkspace,
  onAddAccount,
}) => {
  /* F-232: Recent workspaces at top regardless of account */
  const recentWorkspaces = recentWorkspaceIds
    .map((id) => workspaces.find((w) => w.id === id))
    .filter((w): w is Workspace => w != null)

  /* Group remaining workspaces by account */
  const workspacesByAccount = new Map<string, Workspace[]>()
  for (const account of accounts) {
    const accountWorkspaces = workspaces.filter(
      (w) =>
        w.accountId === account.id &&
        !recentWorkspaceIds.includes(w.id)
    )
    if (accountWorkspaces.length > 0) {
      workspacesByAccount.set(account.id, accountWorkspaces)
    }
  }

  return (
    /* F-220: Same visual style as autocomplete overlay: --bg-elevated, 1px --border-default, 8px radius, shadow */
    <div
      style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        borderRadius: 8,
        boxShadow: '0 4px 16px rgba(0,0,0,0.3), 0 1px 4px rgba(0,0,0,0.15)',
        padding: '8px 0',
        minWidth: 280,
        maxWidth: 360,
        overflow: 'auto',
        maxHeight: 400,
      }}
    >
      {/* Recent workspaces section */}
      {recentWorkspaces.length > 0 && (
        <div>
          {/* Section label: 10px uppercase, 500 weight, --text-ghost, 0.04em tracking */}
          <div
            style={{
              fontSize: 10,
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: 'var(--text-ghost)',
              padding: '6px 12px 4px',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            Recent
          </div>

          {recentWorkspaces.map((workspace) => {
            const account = accounts.find((a) => a.id === workspace.accountId)
            return (
              <WorkspaceItem
                key={workspace.id}
                workspace={workspace}
                account={account}
                isActive={workspace.id === activeWorkspaceId}
                onSelect={() => onSelectWorkspace(workspace.id)}
              />
            )
          })}
        </div>
      )}

      {/* Workspaces grouped by account */}
      {accounts.map((account) => {
        const accountWorkspaces = workspacesByAccount.get(account.id)
        if (!accountWorkspaces || accountWorkspaces.length === 0) return null

        return (
          <div key={account.id}>
            {/* Section label with account name */}
            <div
              style={{
                fontSize: 10,
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                color: 'var(--text-ghost)',
                padding: '6px 12px 4px',
                fontFamily: 'Inter, sans-serif',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginTop: recentWorkspaces.length > 0 ? 4 : 0,
                borderTop:
                  recentWorkspaces.length > 0
                    ? '1px solid var(--border-subtle)'
                    : 'none',
              }}
            >
              <AccountAvatar
                letter={account.username.charAt(0)}
                color={account.color}
                size={14}
              />
              {account.username}
            </div>

            {accountWorkspaces.map((workspace) => (
              <WorkspaceItem
                key={workspace.id}
                workspace={workspace}
                account={account}
                isActive={workspace.id === activeWorkspaceId}
                onSelect={() => onSelectWorkspace(workspace.id)}
              />
            ))}
          </div>
        )
      })}

      {/* "Add GitHub account" at bottom */}
      <div
        style={{
          borderTop: '1px solid var(--border-subtle)',
          marginTop: 4,
          paddingTop: 4,
        }}
      >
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
            width: '100%',
            textAlign: 'left',
            transition: 'color 120ms ease-out', /* F-160 */
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-tertiary)'
          }}
        >
          {/* Dashed circle + text */}
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              border: '1px dashed var(--border-default)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Plus size={10} />
          </div>
          <span>Add GitHub account</span>
        </button>
      </div>
    </div>
  )
}

/* Individual workspace item */
/* Items: 6px 12px padding, flex, 8px gap, avatar + info + status dot */
const WorkspaceItem: React.FC<{
  workspace: Workspace
  account?: GitHubAccount
  isActive: boolean
  onSelect: () => void
}> = ({ workspace, account, isActive, onSelect }) => {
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
        /* Active workspace: --accent-muted bg */
        background: isActive
          ? 'var(--accent-muted)'
          : hovered
            ? 'var(--bg-hover)'
            : 'transparent',
        border: 'none',
        cursor: 'pointer',
        width: '100%',
        textAlign: 'left',
        transition: 'background-color 120ms ease-out', /* F-160 */
      }}
    >
      {/* Account avatar */}
      {account && (
        <AccountAvatar
          letter={account.username.charAt(0)}
          color={account.color}
          size={20}
        />
      )}

      {/* Workspace info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: isActive ? 500 : 400,
            color: 'var(--text-primary)',
            fontFamily: 'Inter, sans-serif',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {workspace.name}
        </div>
        <div
          style={{
            fontSize: 10,
            color: 'var(--text-ghost)',
            fontFamily: "'JetBrains Mono', monospace",
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {workspace.path}
        </div>
      </div>

      {/* Language badge */}
      {workspace.language && (
        <span
          style={{
            fontSize: 10,
            color: 'var(--text-ghost)',
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {workspace.language}
        </span>
      )}

      {/* Account status dot */}
      {account && (
        <span
          style={{
            width: 5,
            height: 5,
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
      )}
    </button>
  )
}
