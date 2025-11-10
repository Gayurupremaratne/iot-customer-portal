// socket.store.ts
import { create } from 'zustand';
import { Socket } from 'socket.io-client';

type SocketState = {
  socket: Socket | null;
  setSocket: (s: Socket | null) => void;
};

export const useSocketStore = create<SocketState>((set) => ({
  socket: null,
  setSocket: (s) => set({ socket: s })
}));
