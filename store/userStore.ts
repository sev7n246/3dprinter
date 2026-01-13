/**
 * Zustand Store for User State
 * With persist middleware for session persistence
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, UserProfileUpdate } from '@/types/models';

interface UserStore {
  user: User | null;
  isLoading: boolean;
  isHydrated: boolean;
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  setHydrated: (isHydrated: boolean) => void;
  updateProfile: (data: Partial<UserProfileUpdate>) => void;
  logout: () => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isHydrated: false,

      setUser: (user) => set({ user, isLoading: false }),

      setLoading: (isLoading) => set({ isLoading }),

      setHydrated: (isHydrated) => set({ isHydrated }),

      updateProfile: (data) =>
        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                ...data,
              }
            : null,
        })),

      logout: () => set({ user: null, isLoading: false }),
    }),
    {
      name: 'user-store',
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
