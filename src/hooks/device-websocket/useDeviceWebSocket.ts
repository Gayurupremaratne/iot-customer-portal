import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

type DeviceDataType = 'TSTAT' | 'SENSOR';

interface DeviceWebSocketHookProps {
  devEUI: string;
  dataType: DeviceDataType;
  userId: string;
  enabled?: boolean;
  onDataUpdate?: (data: any) => void;
  onError?: (error: string) => void;
}

interface DeviceDataUpdate {
  devEUI: string;
  dataType: DeviceDataType;
  data: any;
  timestamp: string;
}

export const useDeviceWebSocket = ({ devEUI, dataType, userId, enabled = true, onDataUpdate, onError }: DeviceWebSocketHookProps) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    // Only connect if all required parameters are available and enabled
    if (!enabled || !devEUI || !userId) {
      // Disconnect if any required parameter is missing
      if (socketRef.current) {
        if (isSubscribed && devEUI) {
          socketRef.current.emit('unsubscribeFromDevice', { devEUI });
        }
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
        setIsSubscribed(false);
      }
      return;
    }

    // Don't reconnect if already connected to the same device
    if (socketRef.current?.connected) {
      return;
    }

    // Create new connection
    const socket = io(`${process.env.NEXT_PUBLIC_APP_LORA_URL || 'http://localhost:3003/'}chirpstack`, {
      transports: ['websocket'],
      autoConnect: true,
      query: {
        userId
      }
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('[DeviceWebSocket] Connected to WebSocket server');
      setIsConnected(true);

      // Subscribe to device data updates
      socket.emit('subscribeToDevice', {
        devEUI,
        dataType
      });
    });

    socket.on('deviceSubscribed', (response: { devEUI: string; dataType: DeviceDataType }) => {
      console.log(`[DeviceWebSocket] Successfully subscribed to ${response.dataType} data for device ${response.devEUI}`);
      setIsSubscribed(true);
    });

    socket.on('deviceDataUpdate', (update: DeviceDataUpdate) => {
      console.log(`[DeviceWebSocket] Received ${update.dataType} data update for device ${update.devEUI}:`, update.data);

      // Only process updates for our specific device
      if (update.devEUI === devEUI) {
        onDataUpdate?.(update.data);
      }
    });

    socket.on('error', (error: { message: string }) => {
      console.error('[DeviceWebSocket] Socket error:', error.message);
      onError?.(error.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('[DeviceWebSocket] Disconnected:', reason);
      setIsConnected(false);
      setIsSubscribed(false);
    });

    socket.on('connect_error', (error) => {
      console.error('[DeviceWebSocket] Connection error:', error);
      setIsConnected(false);
      setIsSubscribed(false);
      onError?.(`Connection error: ${error.message}`);
    });

    // Cleanup function
    return () => {
      if (socketRef.current) {
        if (isSubscribed && devEUI) {
          socketRef.current.emit('unsubscribeFromDevice', { devEUI });
        }
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
        setIsSubscribed(false);
      }
    };
  }, [devEUI, dataType, userId, enabled]);

  return {
    isConnected,
    isSubscribed,
    socket: socketRef.current
  };
};
