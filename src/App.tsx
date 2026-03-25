import React, { useEffect } from 'react';
import TitleBar from '@/components/TitleBar/TitleBar';
import Sidebar from '@/components/Sidebar/Sidebar';
import TabBar from '@/components/TabBar/TabBar';
import StatusBar from '@/components/StatusBar/StatusBar';
import XTerminal from '@/components/Terminal/XTerminal';
import { useThemeStore } from '@/stores/themeStore';

/*
 * App.tsx — Root layout orchestrator
 *
 * Layout structure (F-008, F-001, F-002, F-007):
 *   ┌─────────────────────────────────────────┐
 *   │ TitleBar (32px Win / 40px Mac)   F-001  │
 *   ├────┬────────────────────────────────────┤
 *   │    │ TabBar (34px)               F-006  │
 *   │ S  ├────────────────────────────────────┤
 *   │ i  │                                    │
 *   │ d  │ Content Area (flex: 1)      F-008  │
 *   │ e  │                                    │
 *   │ b  │                                    │
 *   │ a  │                                    │
 *   │ r  │                                    │
 *   │    │                                    │
 *   │ 48 │                                    │
 *   ├────┴────────────────────────────────────┤
 *   │ StatusBar (24px)                 F-007  │
 *   └─────────────────────────────────────────┘
 *
 * F-011: IDE frame has 10px border-radius, overflow:hidden, 1px border --border-default
 * F-211: Dark mode is default — ThemeProvider initializes .light class based on store
 */

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { isDark } = useThemeStore();

  // F-211: Sync theme class on mount and when isDark changes
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
    }
  }, [isDark]);

  return <>{children}</>;
}

export default function App() {
  // Placeholder tabs for the tab bar — terminal-first default (F-200)
  const [tabs, setTabs] = React.useState([
    { id: 'terminal-1', label: 'Terminal' },
  ]);
  const [activeTabId, setActiveTabId] = React.useState('terminal-1');

  const handleTabClose = (id: string) => {
    setTabs((prev) => prev.filter((t) => t.id !== id));
    if (activeTabId === id && tabs.length > 1) {
      const remaining = tabs.filter((t) => t.id !== id);
      setActiveTabId(remaining[0]?.id ?? '');
    }
  };

  // F-172: "+" creates new terminal tab
  const handleNewTab = () => {
    const newId = `terminal-${Date.now()}`;
    setTabs((prev) => [...prev, { id: newId, label: 'Terminal' }]);
    setActiveTabId(newId);
  };

  return (
    <ThemeProvider>
      {/* F-011: IDE frame — 10px radius, overflow:hidden, 1px border */}
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1px solid var(--border-default)',
          backgroundColor: 'var(--bg-base)',
        }}
      >
        {/* F-001: TitleBar on top */}
        <TitleBar />

        {/* F-008: Main area — sidebar + content, fills remaining space */}
        <div
          style={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
          }}
        >
          {/* F-002: Sidebar */}
          <Sidebar />

          {/* Content area — tab bar + main content */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              overflow: 'hidden',
            }}
          >
            {/* F-006: TabBar */}
            <TabBar
              tabs={tabs}
              activeTabId={activeTabId}
              onTabClick={setActiveTabId}
              onTabClose={handleTabClose}
              onNewTab={handleNewTab}
            />

            {/* F-008: Content area fills remaining space */}
            {/* F-200: Terminal-first boot state — xterm.js fills content */}
            <main
              style={{
                flex: 1,
                overflow: 'hidden',
                backgroundColor: 'var(--bg-base)',
                display: 'flex',
              }}
            >
              <XTerminal />
            </main>
          </div>
        </div>

        {/* F-007: StatusBar on bottom */}
        <StatusBar />
      </div>
    </ThemeProvider>
  );
}
