import { create } from 'zustand';
import { storage } from '../storage/mmkv';

export type SyncAction = 'MARK_DELIVERED' | 'MARK_FAILED';

export interface Mutation {
  id: string;
  deliveryId: string;
  action: SyncAction;
  timestamp: number;
  failed?: boolean;
}

interface AppState {
  isOffline: boolean;
  toggleOffline: () => void;
  syncQueue: Mutation[];
  enqueueMutation: (mutation: Mutation) => void;
  dequeueMutation: (mutationId: string) => void;
  markMutationFailed: (mutationId: string) => void;
  resetFailedMutations: () => void;
  clearQueue: () => void;
}

const SYNC_QUEUE_KEY = 'sync_queue';

const getInitialQueue = (): Mutation[] => {
  const q = storage.getString(SYNC_QUEUE_KEY);
  return q ? JSON.parse(q) : [];
};

export const useAppStore = create<AppState>((set, get) => ({
  isOffline: false, // We always start online for simplicity, or we could persist this too.
  toggleOffline: () => set((state) => ({ isOffline: !state.isOffline })),
  syncQueue: getInitialQueue(),
  enqueueMutation: (mutation) => {
    set((state) => {
      const newQueue = [...state.syncQueue, mutation];
      storage.set(SYNC_QUEUE_KEY, JSON.stringify(newQueue));
      return { syncQueue: newQueue };
    });
  },
  dequeueMutation: (mutationId) => {
    set((state) => {
      const newQueue = state.syncQueue.filter((m) => m.id !== mutationId);
      storage.set(SYNC_QUEUE_KEY, JSON.stringify(newQueue));
      return { syncQueue: newQueue };
    });
  },
  markMutationFailed: (mutationId) => {
    set((state) => {
      const newQueue = state.syncQueue.map(m => m.id === mutationId ? { ...m, failed: true } : m);
      storage.set(SYNC_QUEUE_KEY, JSON.stringify(newQueue));
      return { syncQueue: newQueue };
    });
  },
  resetFailedMutations: () => {
    set((state) => {
      const newQueue = state.syncQueue.map(m => ({ ...m, failed: false }));
      storage.set(SYNC_QUEUE_KEY, JSON.stringify(newQueue));
      return { syncQueue: newQueue };
    });
  },
  clearQueue: () => {
    set({ syncQueue: [] });
    storage.delete(SYNC_QUEUE_KEY);
  }
}));
