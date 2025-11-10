import { io, Socket } from 'socket.io-client';

const WS_SERVER_URL = process.env.NEXT_PUBLIC_WS_SERVER_URL;

let socket: Socket | null = null;

export const initSocket = (
  token: string,
  userId: string,
  onConnect?: (socketId: string) => void,
  onDisconnect?: () => void,
  onError?: (error: any) => void
): Socket => {
  if (!socket) {
    socket = io(WS_SERVER_URL, {
      query: { token, userId },
      transports: ['websocket']
    });

    socket.on('connect', () => {
      if (onConnect) {
        onConnect(socket?.id || '');
      }
    });

    socket.on('disconnect', () => {
      if (onDisconnect) {
        onDisconnect();
      }
    });

    socket.on('error', (err) => {
      if (onError) {
        onError(err);
      }
    });
  }

  return socket;
};

export const getSocket = (): Socket | null => socket;
