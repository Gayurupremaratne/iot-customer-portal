'use client';

import { Alert } from '@mui/material';
import { useParams } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from 'store/auth';
import { useRefrigeratorConfiguration } from 'hooks/refridgerator/refrigerator';
import SensorDetails from 'views/refriegrator/SensorDetails';
import SensorList from 'views/refriegrator/SensorList';

const RefridegeratorDashboard = () => {
  const { id } = useParams();
  const { data: ConfigData, isLoading: configLoading } = useRefrigeratorConfiguration(id.toString());
  const MONITORING_API_KEY = process.env.MONITORING_API_KEY || '';
  const MONITORING_WS_URL = process.env.NEXT_PUBLIC_APP_MONITORING_WS_URL || '';

  const [sensorList, setSensorList] = useState<any[]>([]);
  const [selectedSensor, setSelectedSensor] = useState<string | null>(null);
  const [sensorDetails, setSensorDetails] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [socket, setSocket] = useState<Socket | null>(null);

  const sensorDetailsIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!id || !user?.id || !ConfigData) {
      return;
    }
    let newSocket: Socket;

    const connectSocket = () => {
      newSocket = io(MONITORING_WS_URL, {
        path: '/socket.io/',
        transports: ['websocket'],
        query: {
          siteId: id,
          userId: user.id,
          serviceType: 'REFRIGERATOR_MONITORING',
          'x-api-key': MONITORING_API_KEY
        }
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        setErrorMessage(null);
        if (reconnectIntervalRef.current) {
          clearInterval(reconnectIntervalRef.current);
          reconnectIntervalRef.current = null;
        }
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
        setErrorMessage('Disconnected. Attempting to reconnect...');
        attemptReconnect();
      });

      newSocket.on('connect_error', (error: any) => {
        console.error('[client] Connection error:', error);
        setErrorMessage('Connection error. Retrying...');
        setIsConnected(false);
        attemptReconnect();
      });

      newSocket.on('sensorListUpdate', (data: any[]) => {
        setSensorList(data);
      });

      newSocket.on('sensorDetailsUpdate', (details: any) => {
        setSensorDetails(details);
      });

      newSocket.on('error', (error: any) => {
        setErrorMessage(typeof error === 'string' ? error : error.message);
      });

      setSocket(newSocket);
    };

    const attemptReconnect = () => {
      if (!reconnectIntervalRef.current) {
        reconnectIntervalRef.current = setInterval(() => {
          connectSocket();
        }, 5000);
      }
    };

    connectSocket();

    return () => {
      if (newSocket) {
        newSocket.disconnect();
      }
      if (sensorDetailsIntervalRef.current) {
        clearInterval(sensorDetailsIntervalRef.current);
        sensorDetailsIntervalRef.current = null;
      }
      if (reconnectIntervalRef.current) {
        clearInterval(reconnectIntervalRef.current);
        reconnectIntervalRef.current = null;
      }
    };
  }, [id, user?.id, MONITORING_API_KEY, MONITORING_WS_URL, ConfigData]);

  useEffect(() => {
    if (socket && isConnected) {
      setTimeout(() => {
        socket.emit('requestSensorList');
      }, 500);
    }
  }, [socket, isConnected]);

  useEffect(() => {
    if (sensorDetailsIntervalRef.current) {
      clearInterval(sensorDetailsIntervalRef.current);
      sensorDetailsIntervalRef.current = null;
    }

    if (selectedSensor && socket) {
      socket.emit('subscribeToDevice', { devEUI: selectedSensor });
      socket.emit('requestSensorDetails', { sensorId: selectedSensor });
      sensorDetailsIntervalRef.current = setInterval(() => {
        socket.emit('requestSensorDetails', { sensorId: selectedSensor });
      }, 5000);
    }

    return () => {
      if (sensorDetailsIntervalRef.current) {
        clearInterval(sensorDetailsIntervalRef.current);
        sensorDetailsIntervalRef.current = null;
      }
    };
  }, [selectedSensor, socket]);

  const handleSensorSelect = (sensorName: string | null) => {
    setSelectedSensor(sensorName);
    setErrorMessage(null);
  };

  if (!configLoading && !ConfigData) {
    return (
      <Alert
        severity="error"
        sx={{
          width: '100%',
          marginBottom: 2
        }}
      >
        Configurations need to be set before using the system. Please configure the settings in the configuration page.
      </Alert>
    );
  }

  if (!sensorList || sensorList.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          height: '70vh',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column'
        }}
      >
        <h2 style={{ textAlign: 'center', color: '#555' }}>No devices added</h2>
        {errorMessage && <p style={{ color: 'red', marginTop: 16 }}>{errorMessage}</p>}
      </div>
    );
  }

  return (
    <>
      {!configLoading && ConfigData && (
        <Alert
          severity="success"
          sx={{
            width: '100%',
            marginBottom: 2
          }}
        >
          Site has been successfully commissioned. All configurations are properly set.
        </Alert>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          width: '100%',
          height: '75vh',
          padding: 16
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '25%',
            maxHeight: '100vh',
            overflowY: 'auto'
          }}
        >
          <SensorList selectedSensor={selectedSensor} setSelectedSensor={handleSensorSelect} sensorList={sensorList} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'row', width: '75%' }}>
          <SensorDetails details={sensorDetails} socket={socket} />
        </div>

        <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 14 }}>{isConnected ? 'Live' : 'Disconnected'}</span>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: isConnected ? 'green' : 'red',
              boxShadow: isConnected ? '0px 0px 8px green' : '0px 0px 8px red'
            }}
          />
        </div>

        {errorMessage && (
          <div
            style={{
              position: 'absolute',
              bottom: 16,
              right: 16,
              background: 'red',
              color: 'white',
              padding: 8,
              borderRadius: 4
            }}
          >
            {errorMessage}
          </div>
        )}
      </div>
    </>
  );
};

export default RefridegeratorDashboard;
