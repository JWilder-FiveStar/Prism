/// <reference types="vite/client" />

// Type declaration for the Prism IPC API exposed via contextBridge in preload.ts
interface PrismAPI {
  terminal: {
    create: (opts: { cols: number; rows: number; cwd?: string }) => Promise<string>;
    write: (id: string, data: string) => void;
    resize: (id: string, cols: number, rows: number) => void;
    close: (id: string) => Promise<void>;
    onData: (callback: (id: string, data: string) => void) => () => void;
    onExit: (callback: (id: string, exitCode: number) => void) => () => void;
  };
  files: {
    open: (path: string) => Promise<{ content: string; language: string }>;
    save: (path: string, content: string) => Promise<void>;
    onCreated: (callback: (path: string) => void) => () => void;
    onChanged: (callback: (path: string) => void) => () => void;
  };
  git: {
    status: () => Promise<{ branch: string; files: Array<{ path: string; status: string }> }>;
    stage: (paths: string[]) => Promise<void>;
    unstage: (paths: string[]) => Promise<void>;
    commit: (message: string) => Promise<void>;
    branch: () => Promise<{ current: string; all: string[] }>;
    checkout: (branch: string) => Promise<void>;
    push: () => Promise<void>;
    pull: () => Promise<void>;
  };
  workspace: {
    list: () => Promise<Array<{ id: string; name: string; path: string }>>;
    switch: (id: string) => Promise<void>;
    current: () => Promise<{ id: string; name: string; path: string }>;
  };
  theme: {
    get: () => Promise<'dark' | 'light'>;
    set: (mode: 'dark' | 'light') => Promise<void>;
  };
  github: {
    accounts: () => Promise<Array<{ id: string; username: string; status: string }>>;
    login: () => Promise<{ id: string; username: string; status: string }>;
    repos: (accountId: string) => Promise<Array<{ name: string; fullName: string; url: string }>>;
  };
  browser: {
    open: (url: string) => Promise<void>;
    reload: () => void;
    devtools: (open: boolean) => void;
  };
}

interface Window {
  prism: PrismAPI;
}
