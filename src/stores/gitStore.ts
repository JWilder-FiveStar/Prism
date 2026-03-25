import { create } from 'zustand'

interface GitState {
  branch: string
  status: 'clean' | 'dirty'
  staged: string[]
  unstaged: string[]
  ahead: number
  behind: number

  // Actions
  setBranch: (branch: string) => void
  setStatus: (status: 'clean' | 'dirty') => void
  setStaged: (files: string[]) => void
  setUnstaged: (files: string[]) => void
  setAheadBehind: (ahead: number, behind: number) => void
}

export const useGitStore = create<GitState>((set) => ({
  branch: 'main',
  status: 'clean',
  staged: [],
  unstaged: [],
  ahead: 0,
  behind: 0,

  setBranch: (branch) => set({ branch }),
  setStatus: (status) => set({ status }),
  setStaged: (staged) => set({ staged }),
  setUnstaged: (unstaged) => set({ unstaged }),
  setAheadBehind: (ahead, behind) => set({ ahead, behind }),
}))
