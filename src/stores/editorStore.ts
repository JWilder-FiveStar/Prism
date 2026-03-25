import { create } from 'zustand'

export interface EditorTab {
  id: string
  label: string
  path: string
  language: string
  content: string
  isDirty: boolean
}

interface EditorState {
  tabs: EditorTab[]
  activeTabId: string

  // Actions
  addTab: (tab: EditorTab) => void
  removeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
}

export const useEditorStore = create<EditorState>((set) => ({
  tabs: [],
  activeTabId: '',

  addTab: (tab) =>
    set((state) => ({
      tabs: [...state.tabs, tab],
      activeTabId: tab.id,
    })),

  removeTab: (tabId) =>
    set((state) => {
      const remaining = state.tabs.filter((t) => t.id !== tabId)
      return {
        tabs: remaining,
        activeTabId:
          state.activeTabId === tabId
            ? remaining[remaining.length - 1]?.id ?? ''
            : state.activeTabId,
      }
    }),

  setActiveTab: (tabId) => set({ activeTabId: tabId }),
}))
