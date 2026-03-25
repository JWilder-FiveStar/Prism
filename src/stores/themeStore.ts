import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// F-211: Dark mode is the default; theme preference persists across sessions
// F-130: Light mode inverts all surface, text, border, and accent tokens
// F-184: Theme toggle switches between dark and light mode globally

interface ThemeState {
  isDark: boolean;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>()(
  // F-211: Persist theme across sessions
  persist(
    (set) => ({
      // F-211: Dark mode is the default
      isDark: true,

      toggle: () =>
        set((state) => {
          const nextDark = !state.isDark;
          // Apply or remove .light class on documentElement for CSS variable overrides
          if (nextDark) {
            document.documentElement.classList.remove('light');
          } else {
            document.documentElement.classList.add('light');
          }
          return { isDark: nextDark };
        }),
    }),
    {
      name: 'prism-theme',
      onRehydrate: () => (state) => {
        // Re-apply .light class on rehydration if needed
        if (state && !state.isDark) {
          document.documentElement.classList.add('light');
        }
      },
    }
  )
);
