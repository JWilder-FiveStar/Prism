import { create } from 'zustand';

// F-002: Sidebar collapsed 48px; expanded 240px
// F-170: Sidebar icons toggle active panel; clicking active icon collapses sidebar
// F-008: Main content area fills remaining space

export type SidebarPanel = 'files' | 'search' | 'terminal' | 'git' | 'claude';

interface LayoutState {
  activePanel: SidebarPanel;
  sidebarExpanded: boolean;
  panels: {
    editor: boolean;
    browser: boolean;
    terminal: boolean;
    chat: boolean;
  };
  setActivePanel: (panel: SidebarPanel) => void;
  toggleSidebar: () => void;
  togglePanel: (panel: keyof LayoutState['panels']) => void;
}

export const useLayoutStore = create<LayoutState>((set) => ({
  // F-200: App launches to terminal-first view
  activePanel: 'terminal',
  sidebarExpanded: false,
  panels: {
    editor: false,
    browser: false,
    terminal: true,
    chat: false,
  },

  // F-170: Clicking active icon collapses sidebar; clicking inactive switches panel
  setActivePanel: (panel) =>
    set((state) => {
      if (state.activePanel === panel && state.sidebarExpanded) {
        return { sidebarExpanded: false };
      }
      return { activePanel: panel, sidebarExpanded: true };
    }),

  toggleSidebar: () =>
    set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),

  togglePanel: (panel) =>
    set((state) => ({
      panels: { ...state.panels, [panel]: !state.panels[panel] },
    })),
}));
