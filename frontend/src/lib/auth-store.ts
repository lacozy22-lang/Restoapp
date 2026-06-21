import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from './api';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          const { token, user } = data.data;
          localStorage.setItem('admin_token', token);
          set({ token, user, isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },
      logout: () => {
        localStorage.removeItem('admin_token');
        set({ user: null, token: null });
      },
      checkAuth: async () => {
        const token = localStorage.getItem('admin_token');
        if (!token) { set({ user: null, token: null }); return; }
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.data, token });
        } catch {
          localStorage.removeItem('admin_token');
          set({ user: null, token: null });
        }
      },
    }),
    { name: 'warung-auth', partialize: (s) => ({ token: s.token, user: s.user }) }
  )
);
