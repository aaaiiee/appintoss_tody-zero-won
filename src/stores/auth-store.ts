// src/stores/auth-store.ts
import { create } from 'zustand';

type AuthState = {
  token: string | null;
  user: { id: string; nickname: string } | null;
  setAuth: (token: string, user: AuthState['user']) => void;
  clear: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  token: localStorage.getItem('jwt'),
  user: null,
  setAuth: (token, user) => {
    localStorage.setItem('jwt', token);
    set({ token, user });
  },
  clear: () => {
    localStorage.removeItem('jwt');
    set({ token: null, user: null });
  },
}));
