// hooks/useCdcNotifications.ts
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useFilterStore } from 'store/analyticsFilter';
import { WS_DASHBOARD_EVENT_ROOM, WS_NOTIFY_EVENT, WS_PATH } from 'views/analytics/constants/sockets';

type CdcNotificationHookProps = {
  roomId: string;
  onMessage?: (msg: string) => void;
};

export const useCdcNotifications = ({ roomId, onMessage }: CdcNotificationHookProps) => {
  const socketRef = useRef<Socket | null>(null);
  const reconnectIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const BASE_URL = process.env.SERVICE_DASHBOARD_WS_URL;

  const { setUpdatedTime } = useFilterStore();

  useEffect(() => {
    if (!roomId) {
      return;
    }

    const socketInstance = io(BASE_URL, {
      path: WS_PATH,
      transports: ['websocket']
    });

    socketRef.current = socketInstance;

    socketInstance.on('connect', () => {
      socketInstance.emit(WS_DASHBOARD_EVENT_ROOM, { roomId });
      if (reconnectIntervalRef.current) {
        clearInterval(reconnectIntervalRef.current);
        reconnectIntervalRef.current = null;
      }
    });

    socketInstance.on(WS_NOTIFY_EVENT, (payload: { message: string }) => {
      if (onMessage) {
        onMessage(payload.message);
        setUpdatedTime(new Date());
      }
    });

    socketInstance.on('disconnect', () => {
      console.error('[client] Disconnected. Attempting to reconnect...');
    });

    socketInstance.on('connect_error', (error: any) => {
      console.error('[client] Connection error:', error);
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [roomId, onMessage]);
};
