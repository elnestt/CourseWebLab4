import { create } from 'zustand';

interface OnlineState {
  onlineUserIds: number[];
  setOnlineUsers: (ids: number[]) => void;
}

export const useOnlineStore = create<OnlineState>((set) => ({
  onlineUserIds: [],
  setOnlineUsers: (ids) => set({ onlineUserIds: ids.map(Number) }),
}));