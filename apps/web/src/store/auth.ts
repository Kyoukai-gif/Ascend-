import { create } from 'zustand';
import { api } from '../lib/api';
import { applyThemeClass, useUiStore } from './ui';

/** Applique le thème enregistré côté serveur. */
function syncTheme(settings: { theme: string }): void {
  applyThemeClass(settings.theme === 'light' ? 'light' : 'dark');
  useUiStore.setState({ theme: settings.theme === 'light' ? 'light' : 'dark' });
}

export interface UserSettings {
  dailyXpGoal: number;
  theme: string;
  weeklyReminder: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  settings: UserSettings;
}

interface AuthState {
  user: User | null;
  status: 'loading' | 'signedOut' | 'signedIn';
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginDemo: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (name: string) => Promise<void>;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
}

/** État global d'authentification, alimenté par l'API (cookie de session). */
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: 'loading',

  init: async () => {
    try {
      const { user } = await api<{ user: User }>('/auth/me');
      set({ user, status: 'signedIn' });
    syncTheme(user.settings);
    } catch {
      set({ user: null, status: 'signedOut' });
    }
  },

  login: async (email, password) => {
    const { user } = await api<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    set({ user, status: 'signedIn' });
    syncTheme(user.settings);
  },

  register: async (name, email, password) => {
    const { user } = await api<{ user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    set({ user, status: 'signedIn' });
    syncTheme(user.settings);
  },

  loginDemo: async () => {
    const { user } = await api<{ user: User }>('/auth/demo', { method: 'POST' });
    set({ user, status: 'signedIn' });
    syncTheme(user.settings);
  },

  logout: async () => {
    await api('/auth/logout', { method: 'POST' });
    set({ user: null, status: 'signedOut' });
  },

  updateProfile: async (name) => {
    const { user } = await api<{ user: User }>('/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    });
    const current = get().user;
    if (current) set({ user: { ...current, name: user.name } });
  },

  updateSettings: async (patch) => {
    const { settings } = await api<{ settings: UserSettings }>('/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    const current = get().user;
    if (current) set({ user: { ...current, settings } });
  },
}));
