import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Session } from '@/lib/api';

interface AppState {
  session: Session | null;
  theme: 'light' | 'dark';
  setSession: (s: Session | null) => void;
  toggleTheme: () => void;
}

export const useApp = create<AppState>()(
  persist(
    (set) => ({
      session: null,
      theme: 'dark',
      setSession: (session) => set({ session }),
      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
    }),
    { name: 'financeflow-app' },
  ),
);
