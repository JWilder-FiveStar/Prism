import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// F-195: Permission mode stored in workspace state
export type PermissionMode = 'default' | 'plan' | 'accept-edits' | 'bypass'

export type ClaudeState = 'idle' | 'ready' | 'active' | 'awaiting-approval' | 'done'

export type TerminalLineType = 'prompt' | 'ai' | 'output' | 'path' | 'success' | 'warning' | 'error'

export interface TerminalLine {
  id: string
  type: TerminalLineType
  content: string
  timestamp: number
}

export interface TerminalSession {
  id: string
  label: string
  lines: TerminalLine[]
}

// F-194: Token usage and cost tracking
export interface TokenUsage {
  count: number
  cost: number
}

// F-192: Tool call state tracked in terminal store
export type ToolCallStatus = 'pending' | 'approved' | 'denied' | 'running' | 'completed' | 'error'

export interface ToolCall {
  id: string
  name: string
  path: string
  status: ToolCallStatus
  content: string
  statusDetail?: string
  timestamp: number
}

// F-193: Diff staging state
export interface DiffStagingDecision {
  filePath: string
  decision: 'accepted' | 'rejected' | 'pending'
}

interface TerminalState {
  sessions: TerminalSession[]
  activeSessionId: string
  claudeState: ClaudeState
  permissionMode: PermissionMode // F-195
  tokenUsage: TokenUsage // F-194
  suggestions: string[]
  toolCalls: ToolCall[] // F-192
  diffDecisions: DiffStagingDecision[] // F-193
  alwaysAllowed: string[] // F-178: persistent "always allow" rules

  // Actions
  addSession: (session: TerminalSession) => void
  removeSession: (sessionId: string) => void
  setActiveSession: (sessionId: string) => void
  addLine: (sessionId: string, line: TerminalLine) => void
  setClaudeState: (state: ClaudeState) => void
  setPermissionMode: (mode: PermissionMode) => void // F-195
  updateTokens: (usage: TokenUsage) => void // F-194
  setSuggestions: (suggestions: string[]) => void
  // F-192: Tool call actions
  addToolCall: (toolCall: ToolCall) => void
  updateToolCallStatus: (id: string, status: ToolCallStatus) => void
  // F-193: Diff staging actions
  setDiffDecision: (filePath: string, decision: DiffStagingDecision['decision']) => void
  clearDiffDecisions: () => void
  // F-178: Always allow
  addAlwaysAllowed: (toolName: string) => void
}

const createDefaultSession = (): TerminalSession => ({
  id: 'default',
  label: 'Terminal',
  lines: [],
})

export const useTerminalStore = create<TerminalState>()(
  // F-190: Persist terminal sessions across restarts
  persist(
    (set) => ({
      sessions: [createDefaultSession()],
      activeSessionId: 'default',
      claudeState: 'idle',
      permissionMode: 'default', // F-195
      tokenUsage: { count: 0, cost: 0 }, // F-194
      suggestions: [],
      toolCalls: [], // F-192
      diffDecisions: [], // F-193
      alwaysAllowed: [], // F-178

      addSession: (session) =>
        set((state) => ({
          sessions: [...state.sessions, session],
        })),

      removeSession: (sessionId) =>
        set((state) => ({
          sessions: state.sessions.filter((s) => s.id !== sessionId),
          activeSessionId:
            state.activeSessionId === sessionId
              ? state.sessions[0]?.id ?? ''
              : state.activeSessionId,
        })),

      setActiveSession: (sessionId) =>
        set({ activeSessionId: sessionId }),

      addLine: (sessionId, line) =>
        set((state) => ({
          sessions: state.sessions.map((s) =>
            s.id === sessionId ? { ...s, lines: [...s.lines, line] } : s
          ),
        })),

      setClaudeState: (claudeState) => set({ claudeState }),

      setPermissionMode: (permissionMode) => set({ permissionMode }), // F-195

      updateTokens: (tokenUsage) => set({ tokenUsage }), // F-194

      setSuggestions: (suggestions) => set({ suggestions }),

      // F-192: Tool call management
      addToolCall: (toolCall) =>
        set((state) => ({
          toolCalls: [...state.toolCalls, toolCall],
        })),

      updateToolCallStatus: (id, status) =>
        set((state) => ({
          toolCalls: state.toolCalls.map((tc) =>
            tc.id === id ? { ...tc, status } : tc
          ),
        })),

      // F-193: Diff staging management
      setDiffDecision: (filePath, decision) =>
        set((state) => {
          const existing = state.diffDecisions.findIndex((d) => d.filePath === filePath)
          if (existing >= 0) {
            const updated = [...state.diffDecisions]
            updated[existing] = { filePath, decision }
            return { diffDecisions: updated }
          }
          return { diffDecisions: [...state.diffDecisions, { filePath, decision }] }
        }),

      clearDiffDecisions: () => set({ diffDecisions: [] }),

      // F-178: Always allow rules
      addAlwaysAllowed: (toolName) =>
        set((state) => ({
          alwaysAllowed: state.alwaysAllowed.includes(toolName)
            ? state.alwaysAllowed
            : [...state.alwaysAllowed, toolName],
        })),
    }),
    {
      name: 'prism-terminal',
      // Only persist sessions and always-allowed rules, not transient state
      partialize: (state) => ({
        sessions: state.sessions,
        activeSessionId: state.activeSessionId,
        permissionMode: state.permissionMode,
        alwaysAllowed: state.alwaysAllowed,
      }),
    }
  )
)
