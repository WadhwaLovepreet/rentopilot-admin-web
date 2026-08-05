import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

type AuthSession = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
  refreshTokenExpiresAt: string;
  sessionId: string;
};

type AuthUser = {
  id: string;
  username: string;
  displayName: string | null;
  isActive: boolean;
};

type AuthState = {
  user: AuthUser | null;
  session: AuthSession | null;
  setAuth: (user: AuthUser, session: AuthSession) => void;
  clearAuth: () => void;
  updateSession: (session: AuthSession) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      session: null,
      setAuth: (user, session) => set({ user, session }),
      clearAuth: () => set({ user: null, session: null }),
      updateSession: (session) => set((state) => ({ ...state, session })),
    }),
    {
      name: 'urbanrento-admin-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ user: state.user, session: state.session }),
    },
  ),
);

export const getAccessToken = () => useAuthStore.getState().session?.accessToken ?? null;
