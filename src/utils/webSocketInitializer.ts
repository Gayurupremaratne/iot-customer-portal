import { io, Socket } from 'socket.io-client';
import { SOCKET_PATH } from 'types/web-sockets';

type Props = {
  siteId?: string;
  userId: string;
  apiKey?: string;
  wsUrl: string;
  event: string;
  onStatusChange?: (status: 'connected' | 'disconnected' | 'error', errorMessage: string) => void;
};

export const InitializeSocketWithHandlers = ({
  siteId,
  userId,
  apiKey,
  wsUrl,
  event,
  onStatusChange
}: Props): { socket: Socket; cleanup: () => void } => {
  let reconnectInterval: NodeJS.Timeout | null = null;
  const socket: Socket = io(wsUrl, {
    path: SOCKET_PATH,
    transports: ['websocket'],
    query: {
      siteId,
      userId,
      'x-api-key': apiKey,
      event
    }
  });

  const attemptReconnect = () => {
    if (!reconnectInterval) {
      reconnectInterval = setInterval(() => {
        socket.connect();
      }, 5000);
    }
  };

  socket.on('connect', () => {
    onStatusChange?.('connected', `Connected to Websocket:${event}`);
    if (reconnectInterval) {
      clearInterval(reconnectInterval);
      reconnectInterval = null;
    }
  });

  socket.on('disconnect', () => {
    onStatusChange?.('disconnected', `Disconnected:${event}. Attempting to reconnect...`);
    attemptReconnect();
  });

  socket.on('connect_error', (error) => {
    console.error('[socket] connect_error:', error);
    onStatusChange?.('error', `Connection error:${event}. Retrying...`);
    attemptReconnect();
  });

  socket.on('error', (error: any) => {
    const message = typeof error === 'string' ? error : error.message;
    onStatusChange?.('error', message);
  });

  const cleanup = () => {
    socket.disconnect();
    if (reconnectInterval) {
      clearInterval(reconnectInterval);
      reconnectInterval = null;
    }
  };

  return { socket, cleanup };
};
