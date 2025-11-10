'use client';

import React, { useEffect, useRef, useState } from 'react';
import io, { Socket } from 'socket.io-client';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useGetLatestUplinks } from 'hooks/lorawan/lorawan';
import { useParams } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { formatDateTime } from 'utils/formatter';

export interface UplinkData {
  _id?: string;
  devEUI?: string;
  __v?: number;
  centralizedEnabled?: boolean;
  data?: {
    temperature?: number;
    humidity?: number;
    time?: string;
    [key: string]: any;
  };
  type?: string;
  updatedAt?: string;
  siteName?: string;
  deviceName?: string;
  timeZone?: string;
  deviceType?: string;
  orgName?: string;
  unitNumber?: number;
  applicationId?: string;
  batteryLevel?: number;
  [key: string]: any;
}

interface DeviceUplinksProps {
  deviceEUI: string;
}

const UplinkItem: React.FC<{ uplink: UplinkData }> = ({ uplink }) => {
  const { devEUI, updatedAt, data, deviceName } = uplink;
  const rawTimestamp = data?.time || updatedAt;

  const timestamp = rawTimestamp ? formatDateTime(rawTimestamp, 'datetime') : 'Unknown';

  // Create a new data object with the time key updated to formatted timestamp
  const processedData = data ? { ...data } : {};
  if (processedData.time) {
    processedData.time = timestamp;
  }

  return (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box display="flex" flexDirection="column">
          <Typography variant="caption" color="text.secondary">
            {timestamp}
          </Typography>
          <Typography variant="caption">{deviceName || devEUI || 'Unknown Device'}</Typography>
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Box>
          {processedData && Object.keys(processedData).length > 0 && (
            <Box mt={1}>
              <List dense>
                {Object.entries(processedData).map(([key, value]) => (
                  <ListItem key={key} disableGutters>
                    <ListItemText primary={`${key}: ${value}`} />
                  </ListItem>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

const DeviceUplinks: React.FC<DeviceUplinksProps> = ({ deviceEUI }) => {
  const params = useParams();
  const { id } = params;

  const [count, setCount] = useState<number>(10);

  const { data: initialUplinks, isLoading } = useGetLatestUplinks(id as string, deviceEUI as string, count, Boolean(id && deviceEUI));

  const [uplinks, setUplinks] = useState<UplinkData[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');
  const [socketError, setSocketError] = useState<string>('');
  const socketRef = useRef<Socket | null>(null);
  const { user } = useAuthStore();

  useEffect(() => {
    if (initialUplinks && Array.isArray(initialUplinks)) {
      setUplinks((prev) => {
        const combined = [...initialUplinks, ...prev];
        return Array.from(new Map(combined.map((uplink) => [uplink._id, uplink])).values());
      });
    }
  }, [initialUplinks]);

  useEffect(() => {
    if (!deviceEUI) {
      return;
    }

    const newSocket = io(`${process.env.NEXT_PUBLIC_APP_LORA_URL || 'http://localhost:3003/'}chirpstack`, {
      query: { userId: user?.id || '' }
    });
    socketRef.current = newSocket;

    newSocket.on('connect', () => {
      setConnectionStatus('connected');
      newSocket.emit('subscribeToDevice', { devEUI: deviceEUI });
    });

    newSocket.on('dataUpdate', (data: UplinkData) => {
      setUplinks((prev) => {
        const isDuplicate = data._id ? prev.some((uplink) => uplink._id === data._id) : false;
        if (isDuplicate) {
          return prev;
        }
        const newArr = [data, ...prev];
        if (newArr.length > 300) {
          newArr.pop();
        }
        return newArr;
      });
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', (err) => {
      setConnectionStatus('error');
      setSocketError(err.message || 'Connection error');
    });

    return () => {
      newSocket.disconnect();
    };
  }, [deviceEUI]);

  return (
    <Box sx={{ p: 2, width: '100%', minHeight: '100%', boxSizing: 'border-box' }}>
      <Box mb={2}>
        <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
          <InputLabel id="uplink-count-label">Uplink Count</InputLabel>
          <Select labelId="uplink-count-label" value={count} onChange={(e) => setCount(Number(e.target.value))} label="Uplink Count">
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <Box mb={2} display="flex" alignItems="center">
        {connectionStatus === 'connecting' && (
          <>
            <Typography variant="body2" color="text.secondary">
              Connecting...
            </Typography>
            <CircularProgress size={14} sx={{ ml: 1 }} />
          </>
        )}
        {connectionStatus === 'connected' && (
          <>
            <Typography variant="body2" color="primary">
              Connected & fetching data
            </Typography>
            <CircularProgress size={14} sx={{ ml: 1 }} />
          </>
        )}
        {connectionStatus === 'disconnected' && (
          <Typography variant="body2" color="warning.main">
            Disconnected. Trying to reconnect...
          </Typography>
        )}
        {connectionStatus === 'error' && (
          <Typography variant="body2" color="error">
            Socket Error: {socketError}
          </Typography>
        )}
      </Box>

      {isLoading && uplinks.length === 0 ? (
        <Typography variant="body1">Loading uplink data...</Typography>
      ) : uplinks.length === 0 ? (
        <Typography variant="body1">No uplink data received yet.</Typography>
      ) : (
        <Box sx={{ maxHeight: '100%', overflowY: 'auto' }}>
          {uplinks.map((uplink) => (
            <UplinkItem key={uplink._id || Math.random().toString()} uplink={uplink} />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default DeviceUplinks;
