import { contextBridge, ipcRenderer } from 'electron';

// Typed IPC API exposed to renderer via contextBridge
// Channels follow {subsystem}:{action} naming convention from architecture.md

export interface PrismAPI {
  // Terminal channels
  terminal: {
    create: (opts: { cols: number; rows: number; cwd?: string }) => Promise<string>;
    write: (id: string, data: string) => void;
    resize: (id: string, cols: number, rows: number) => void;
    close: (id: string) => Promise<void>;
    onData: (callback: (id: string, data: string) => void) => () => void;
    onExit: (callback: (id: string, exitCode: number) => void) => () => void;
  };
  // File channels
  files: {
    open: (path: string) => Promise<{ content: string; language: string }>;
    save: (path: string, content: string) => Promise<void>;
    onCreated: (callback: (path: string) => void) => () => void;
    onChanged: (callback: (path: string) => void) => () => void;
  };
  // Git channels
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
  // Workspace channels
  workspace: {
    list: () => Promise<Array<{ id: string; name: string; path: string }>>;
    switch: (id: string) => Promise<void>;
    current: () => Promise<{ id: string; name: string; path: string }>;
  };
  // Theme channels
  theme: {
    get: () => Promise<'dark' | 'light'>;
    set: (mode: 'dark' | 'light') => Promise<void>;
  };
  // GitHub channels
  github: {
    accounts: () => Promise<Array<{ id: string; username: string; status: string }>>;
    login: () => Promise<{ id: string; username: string; status: string }>;
    repos: (accountId: string) => Promise<Array<{ name: string; fullName: string; url: string }>>;
  };
  // Browser channels
  browser: {
    open: (url: string) => Promise<void>;
    reload: () => void;
    devtools: (open: boolean) => void;
  };
}

const api: PrismAPI = {
  terminal: {
    create: (opts) => ipcRenderer.invoke('terminal:create', opts),
    write: (id, data) => ipcRenderer.send('terminal:write', id, data),
    resize: (id, cols, rows) => ipcRenderer.send('terminal:resize', id, cols, rows),
    close: (id) => ipcRenderer.invoke('terminal:close', id),
    onData: (callback) => {
      const handler = (_event: Electron.IpcRendererEvent, id: string, data: string) => callback(id, data);
      ipcRenderer.on('terminal:data', handler);
      return () => ipcRenderer.removeListener('terminal:data', handler);
    },
    onExit: (callback) => {
      const handler = (_event: Electron.IpcRendererEvent, id: string, exitCode: number) => callback(id, exitCode);
      ipcRenderer.on('terminal:exit', handler);
      return () => ipcRenderer.removeListener('terminal:exit', handler);
    },
  },
  files: {
    open: (path) => ipcRenderer.invoke('files:open', path),
    save: (path, content) => ipcRenderer.invoke('files:save', path, content),
    onCreated: (callback) => {
      const handler = (_event: Electron.IpcRendererEvent, path: string) => callback(path);
      ipcRenderer.on('files:created', handler);
      return () => ipcRenderer.removeListener('files:created', handler);
    },
    onChanged: (callback) => {
      const handler = (_event: Electron.IpcRendererEvent, path: string) => callback(path);
      ipcRenderer.on('files:changed', handler);
      return () => ipcRenderer.removeListener('files:changed', handler);
    },
  },
  git: {
    status: () => ipcRenderer.invoke('git:status'),
    stage: (paths) => ipcRenderer.invoke('git:stage', paths),
    unstage: (paths) => ipcRenderer.invoke('git:unstage', paths),
    commit: (message) => ipcRenderer.invoke('git:commit', message),
    branch: () => ipcRenderer.invoke('git:branch'),
    checkout: (branch) => ipcRenderer.invoke('git:checkout', branch),
    push: () => ipcRenderer.invoke('git:push'),
    pull: () => ipcRenderer.invoke('git:pull'),
  },
  workspace: {
    list: () => ipcRenderer.invoke('workspace:list'),
    switch: (id) => ipcRenderer.invoke('workspace:switch', id),
    current: () => ipcRenderer.invoke('workspace:current'),
  },
  theme: {
    get: () => ipcRenderer.invoke('theme:get'),
    set: (mode) => ipcRenderer.invoke('theme:set', mode),
  },
  github: {
    accounts: () => ipcRenderer.invoke('github:accounts'),
    login: () => ipcRenderer.invoke('github:login'),
    repos: (accountId) => ipcRenderer.invoke('github:repos', accountId),
  },
  browser: {
    open: (url) => ipcRenderer.invoke('browser:open', url),
    reload: () => ipcRenderer.send('browser:reload'),
    devtools: (open) => ipcRenderer.send('browser:devtools', open),
  },
};

contextBridge.exposeInMainWorld('prism', api);
