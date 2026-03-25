import { app, BrowserWindow, shell, ipcMain } from 'electron';
import { join } from 'path';
import { is } from '@electron-toolkit/utils';

// F-001: Custom frameless window for Win/Linux (32px titlebar), native inset for macOS (40px)
function createWindow(): void {
  const isMac = process.platform === 'darwin';

  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    // F-001: frameless on Windows/Linux for custom titlebar; hiddenInset on macOS for traffic lights
    frame: isMac ? undefined : false,
    titleBarStyle: isMac ? 'hiddenInset' : undefined,
    // F-011: 10px border-radius (handled by CSS overflow:hidden, but set for native window)
    backgroundColor: '#09090B', // F-120: dark mode base background
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow.show();
  });

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url);
    return { action: 'deny' };
  });

  // Load the renderer
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

// ============================================================
// F-191: Terminal IPC handlers (node-pty integration)
// node-pty sessions managed per terminal tab
// ============================================================
const terminalSessions = new Map<string, import('node-pty').IPty>();
let ptyIdCounter = 0;

function setupTerminalIPC(): void {
  // terminal:create — spawn a new pty, return generated id
  ipcMain.handle('terminal:create', async (_event, { cols, rows, cwd }: { cols: number; rows: number; cwd?: string }) => {
    const id = `pty-${++ptyIdCounter}`;
    try {
      const pty = await import('node-pty');
      const shellPath = process.platform === 'win32' ? 'powershell.exe' : (process.env.SHELL || 'bash');
      const ptyProcess = pty.spawn(shellPath, [], {
        name: 'xterm-256color',
        cols,
        rows,
        cwd: cwd || process.env.HOME || process.cwd(),
        env: process.env as Record<string, string>,
      });

      terminalSessions.set(id, ptyProcess);

      // Forward pty output to renderer (positional args)
      ptyProcess.onData((data: string) => {
        const win = BrowserWindow.getAllWindows()[0];
        if (win) {
          win.webContents.send('terminal:data', id, data);
        }
      });

      ptyProcess.onExit(({ exitCode }: { exitCode: number }) => {
        terminalSessions.delete(id);
        const win = BrowserWindow.getAllWindows()[0];
        if (win) {
          win.webContents.send('terminal:exit', id, exitCode);
        }
      });

      return id;
    } catch (err) {
      throw new Error(`Failed to create terminal: ${err}`);
    }
  });

  // terminal:write — send input to pty (fire-and-forget via send/on)
  ipcMain.on('terminal:write', (_event, id: string, data: string) => {
    const session = terminalSessions.get(id);
    if (session) {
      session.write(data);
    }
  });

  // terminal:resize — resize pty (fire-and-forget via send/on)
  ipcMain.on('terminal:resize', (_event, id: string, cols: number, rows: number) => {
    const session = terminalSessions.get(id);
    if (session) {
      session.resize(cols, rows);
    }
  });

  // terminal:close — kill pty
  ipcMain.handle('terminal:close', async (_event, id: string) => {
    const session = terminalSessions.get(id);
    if (session) {
      session.kill();
      terminalSessions.delete(id);
    }
  });
}

// ============================================================
// F-227: GitHub IPC handlers (keytar token storage)
// ============================================================
function setupGitHubIPC(): void {
  ipcMain.handle('github:accounts', async () => {
    // Return stored accounts from keytar
    try {
      const keytar = await import('keytar');
      const credentials = await keytar.findCredentials('prism-github');
      return credentials.map((c: { account: string }) => ({ username: c.account }));
    } catch {
      return [];
    }
  });

  ipcMain.handle('github:login', async () => {
    // F-224: OAuth device flow — returns device code for user to enter
    // Actual implementation would call GitHub's device authorization endpoint
    return { deviceCode: '', userCode: '', verificationUri: 'https://github.com/login/device' };
  });

  ipcMain.handle('github:repos', async (_event, accountId: string) => {
    // F-225: List repos for account
    return { accountId, repos: [] };
  });
}

// ============================================================
// Theme IPC
// ============================================================
function setupThemeIPC(): void {
  ipcMain.handle('theme:get', async () => {
    return { isDark: true };
  });

  ipcMain.handle('theme:set', async (_event, isDark: boolean) => {
    // Theme is managed in renderer via CSS classes
    return { isDark };
  });
}

app.whenReady().then(() => {
  // Setup all IPC handlers before creating windows
  setupTerminalIPC();
  setupGitHubIPC();
  setupThemeIPC();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Cleanup terminal sessions on quit
app.on('before-quit', () => {
  for (const [, session] of terminalSessions) {
    session.kill();
  }
  terminalSessions.clear();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
