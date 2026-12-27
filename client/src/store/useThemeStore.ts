import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemePreference = 'dark' | 'light' | 'auto';

interface ThemeState {
  colorScheme: ThemePreference;
  setColorScheme: (scheme: ThemePreference) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      colorScheme: 'dark',
      setColorScheme: (colorScheme) => set({ colorScheme }),
    }),
    {
      name: 'habitflow-theme',
    }
  )
);
