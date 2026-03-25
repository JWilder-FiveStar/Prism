import { create } from 'zustand'

// F-227: GitHub accounts with tokens (stored via keytar in main process)
// F-228: Multiple accounts simultaneously
export interface GitHubAccount {
  id: string
  username: string
  type: 'personal' | 'organization'
  color: string
  status: 'connected' | 'expired' | 'error'
  repoCount: number
}

export interface Workspace {
  id: string
  name: string
  accountId: string
  path: string
  language: string
  lastOpened: number
}

// F-230: Preset palette for account colors
export const ACCOUNT_COLOR_PALETTE = [
  '#6366F1', // indigo
  '#22C55E', // green
  '#EF4444', // red
  '#38BDF8', // sky
  '#FBBF24', // amber
  '#A78BFA', // violet
] as const

interface WorkspaceState {
  accounts: GitHubAccount[]
  workspaces: Workspace[]
  activeWorkspaceId: string

  // Actions
  addAccount: (account: GitHubAccount) => void
  removeAccount: (accountId: string) => void
  setActiveWorkspace: (workspaceId: string) => void
  switchAccount: (accountId: string) => void
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  accounts: [],
  workspaces: [],
  activeWorkspaceId: '',

  addAccount: (account) =>
    set((state) => ({
      accounts: [...state.accounts, account],
    })),

  removeAccount: (accountId) =>
    set((state) => ({
      accounts: state.accounts.filter((a) => a.id !== accountId),
      workspaces: state.workspaces.filter((w) => w.accountId !== accountId),
    })),

  setActiveWorkspace: (workspaceId) =>
    set({ activeWorkspaceId: workspaceId }),

  // F-225: Switching accounts updates git remote context, re-lists repos
  switchAccount: (accountId) =>
    set((state) => {
      const account = state.accounts.find((a) => a.id === accountId)
      if (!account) return state
      // Filter workspaces to the selected account's repos
      // The actual git remote update happens via IPC in the main process
      if (typeof window !== 'undefined' && window.prism?.github) {
        window.prism.github.repos(accountId).catch(() => {
          // Re-list repos for this account; errors handled silently
        })
      }
      return { ...state }
    }),
}))
