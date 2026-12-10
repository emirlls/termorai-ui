import { create } from 'zustand';

interface LiveState {
  /** The live stream is open: finished work arrives by itself, so screens need not poll. */
  connected: boolean;
  setConnected: (connected: boolean) => void;
}

export const useLiveStore = create<LiveState>()((set) => ({
  connected: false,
  setConnected: (connected) => set({ connected }),
}));
