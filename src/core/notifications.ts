import { create } from 'zustand';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
  tone?: 'info' | 'success' | 'warning' | 'error';
}

interface ToastStore {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, 'id'>) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: (toast) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export async function notifyUser(title: string, body: string, enabled = true): Promise<void> {
  useToastStore.getState().push({ title, body, tone: 'info' });
  if (!enabled) return;

  try {
    if (typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window) {
      const { isPermissionGranted, requestPermission, sendNotification } = await import(
        '@tauri-apps/plugin-notification'
      );
      let granted = await isPermissionGranted();
      if (!granted) {
        const perm = await requestPermission();
        granted = perm === 'granted';
      }
      if (granted) {
        sendNotification({ title, body });
      }
    }
  } catch {
    // Fallback already shown via in-app toast
  }
}
