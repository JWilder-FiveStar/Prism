import { useRef, useEffect } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';
import { useThemeStore } from '@/stores/themeStore';
import '@xterm/xterm/css/xterm.css';

/*
 * XTerminal — real xterm.js terminal connected to node-pty via IPC bridge.
 *
 * F-020: Terminal fills content area
 * F-101: JetBrains Mono 13px
 * F-120/F-130: Dark/light theme colors synced from themeStore
 * F-163: Cursor blink
 * F-164: prefers-reduced-motion respected (xterm handles internally)
 */

const DARK_THEME = {
  background: '#09090B',
  foreground: '#FAFAFA',
  cursor: '#FAFAFA',
  cursorAccent: '#09090B',
  selectionBackground: 'rgba(99,102,241,0.3)',
  selectionForeground: '#FAFAFA',
  black: '#09090B',
  red: '#EF4444',
  green: '#22C55E',
  yellow: '#FBBF24',
  blue: '#6366F1',
  magenta: '#A78BFA',
  cyan: '#38BDF8',
  white: '#FAFAFA',
  brightBlack: '#63636E',
  brightRed: '#F87171',
  brightGreen: '#4ADE80',
  brightYellow: '#FDE68A',
  brightBlue: '#818CF8',
  brightMagenta: '#C4B5FD',
  brightCyan: '#7DD3FC',
  brightWhite: '#FFFFFF',
};

const LIGHT_THEME = {
  background: '#FFFFFF',
  foreground: '#111113',
  cursor: '#111113',
  cursorAccent: '#FFFFFF',
  selectionBackground: 'rgba(79,70,229,0.2)',
  selectionForeground: '#111113',
  black: '#111113',
  red: '#DC2626',
  green: '#16A34A',
  yellow: '#D97706',
  blue: '#4F46E5',
  magenta: '#7C3AED',
  cyan: '#2563EB',
  white: '#FAFAFA',
  brightBlack: '#9D9DA6',
  brightRed: '#EF4444',
  brightGreen: '#22C55E',
  brightYellow: '#FBBF24',
  brightBlue: '#6366F1',
  brightMagenta: '#A78BFA',
  brightCyan: '#38BDF8',
  brightWhite: '#FFFFFF',
};

interface XTerminalProps {
  cwd?: string;
}

export default function XTerminal({ cwd }: XTerminalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const fitRef = useRef<FitAddon | null>(null);
  const ptyIdRef = useRef<string | null>(null);
  const isDark = useThemeStore((s) => s.isDark);

  // Mount terminal once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const term = new Terminal({
      fontFamily: "'JetBrains Mono', 'Cascadia Code', 'Fira Code', monospace",
      fontSize: 13,
      lineHeight: 1.4,
      cursorBlink: true,
      cursorStyle: 'block',
      theme: isDark ? DARK_THEME : LIGHT_THEME,
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.loadAddon(new WebLinksAddon());

    term.open(container);
    fitAddon.fit();

    termRef.current = term;
    fitRef.current = fitAddon;

    // Spawn PTY via IPC — main process generates the id
    window.prism.terminal.create({
      cols: term.cols,
      rows: term.rows,
      cwd,
    }).then((id) => {
      ptyIdRef.current = id;
    });

    // PTY output → xterm
    const removeData = window.prism.terminal.onData((id, data) => {
      if (id === ptyIdRef.current) {
        term.write(data);
      }
    });

    // PTY exit
    const removeExit = window.prism.terminal.onExit((id, _exitCode) => {
      if (id === ptyIdRef.current) {
        term.write('\r\n\x1b[90m[Process exited]\x1b[0m\r\n');
        ptyIdRef.current = null;
      }
    });

    // xterm input → PTY
    const inputDisposable = term.onData((data) => {
      if (ptyIdRef.current) {
        window.prism.terminal.write(ptyIdRef.current, data);
      }
    });

    // Auto-fit on container resize
    const resizeObserver = new ResizeObserver(() => {
      try {
        fitAddon.fit();
      } catch {
        // Terminal may be disposed during cleanup
        return;
      }
      if (ptyIdRef.current) {
        window.prism.terminal.resize(ptyIdRef.current, term.cols, term.rows);
      }
    });
    resizeObserver.observe(container);

    term.focus();

    return () => {
      inputDisposable.dispose();
      removeData();
      removeExit();
      resizeObserver.disconnect();
      if (ptyIdRef.current) {
        window.prism.terminal.close(ptyIdRef.current);
        ptyIdRef.current = null;
      }
      term.dispose();
      termRef.current = null;
      fitRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme changes to live terminal
  useEffect(() => {
    if (termRef.current) {
      termRef.current.options.theme = isDark ? DARK_THEME : LIGHT_THEME;
    }
  }, [isDark]);

  return <div ref={containerRef} style={{ flex: 1, overflow: 'hidden' }} />;
}
