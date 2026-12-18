import { create } from "zustand";
import { apiClient } from "@/lib/api";
import type { Badge, User } from "@/lib/schemas";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "info" | "success" | "gold" | "error";
}

export interface LastTopicSummary {
  topicId: string;
  topicTitle: string;
  correctCount: number;
  totalCount: number;
  xpEarned: number;
  unlockedBadges: Badge[];
}

interface ArenaState {
  user: User | null;
  loadingUser: boolean;
  toasts: ToastItem[];
  lastTopicSummary: LastTopicSummary | null;
  hydrateUser: () => Promise<void>;
  setUser: (user: User) => void;
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  setLastTopicSummary: (summary: LastTopicSummary) => void;
}

export const useArenaStore = create<ArenaState>((set, get) => ({
  user: null,
  loadingUser: false,
  toasts: [],
  lastTopicSummary: null,

  hydrateUser: async () => {
    if (get().loadingUser) return;
    set({ loadingUser: true });
    try {
      const user = await apiClient.getCurrentUser();
      set({ user, loadingUser: false });
    } catch {
      set({ loadingUser: false });
    }
  },

  setUser: (user) => set({ user }),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4000);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  setLastTopicSummary: (summary) => set({ lastTopicSummary: summary }),
}));
