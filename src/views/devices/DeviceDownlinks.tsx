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
  Chip
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { formatDateTime } from 'utils/formatter';
import axiosServices from 'utils/axios';

export interface DownlinkData {
  _id?: string;
  devEui: string;
  timestamp: string;
  channelHex?: string;
  channelName?: string;
  typeHex?: string;
  typeName?: string;
  rawPayload: string;
  base64Payload: string;
  knownCommand?: string;
  temperatureC?: number;
  temperatureF?: number;
  [key: string]: any;
}

interface DeviceDownlinksProps {
  deviceEUI: string;
}

const DownlinkItem: React.FC<{ downlink: DownlinkData }> = ({ downlink }) => {
  const { timestamp, channelName, typeName, knownCommand, temperatureF, rawPayload, base64Payload } = downlink;

  const formattedTimestamp = timestamp ? formatDateTime(timestamp, 'datetime') : 'Unknown';

  const getCommandChip = (command?: string) => {
    if (!command) {
      return null;
    }
    return <Chip label={command} color="primary" size="small" sx={{ ml: 1 }} />;
  };

  const getTemperatureChip = (temp?: number) => {
    if (temp === undefined || temp === null) {
      return null;
    }
    return <Chip label={`${temp.toFixed(1)}°F`} color="primary" size="small" sx={{ ml: 1 }} />;
  };

  return (
    <Accordion>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box display="flex" flexDirection="column" sx={{ width: '100%' }}>
          <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ width: '100%' }}>
            <Typography variant="caption" color="text.secondary">
              {formattedTimestamp}
            </Typography>
            <Box display="flex" alignItems="center">
              {getCommandChip(knownCommand)}
              {getTemperatureChip(temperatureF)}
            </Box>
          </Box>
          {channelName && (
            <Typography variant="caption" color="text.white">
              {channelName} {typeName && `- ${typeName}`}
            </Typography>
          )}
        </Box>
      </AccordionSummary>
      <AccordionDetails>
        <Box>
          <List dense>
            {channelName && (
              <ListItem disableGutters>
                <ListItemText primary={`Channel: ${channelName} (${downlink.channelHex})`} />
              </ListItem>
            )}
            {typeName && (
              <ListItem disableGutters>
                <ListItemText primary={`Type: ${typeName} (${downlink.typeHex})`} />
              </ListItem>
            )}
            {knownCommand && (
              <ListItem disableGutters>
                <ListItemText primary={`Command: ${knownCommand}`} />
              </ListItem>
            )}
            {temperatureF && (
              <ListItem disableGutters>
                <ListItemText primary={`Temperature: ${temperatureF?.toFixed(1)}°F (${downlink.temperatureC?.toFixed(1)}°C)`} />
              </ListItem>
            )}
            <ListItem disableGutters>
              <ListItemText primary={`Raw Payload: ${rawPayload}`} />
            </ListItem>
            <ListItem disableGutters>
              <ListItemText primary={`Base64 Payload: ${base64Payload}`} />
            </ListItem>
          </List>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

const DeviceDownlinks: React.FC<DeviceDownlinksProps> = ({ deviceEUI }) => {
  const [downlinks, setDownlinks] = useState<DownlinkData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [socketError, setSocketError] = useState<string>('');
  const socketRef = useRef<Socket | null>(null);

  // Fetch last 20 downlinks from API
  const fetchDownlinks = async () => {
    if (!deviceEUI) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await axiosServices(`/api/downlink/${deviceEUI}/last`, {
        method: 'GET',
        headers: {
          'X-API-Key': process.env.NEXT_PUBLIC_DOWNLINK_API_KEY
        },
        baseURL: process.env.NEXT_PUBLIC_DOWNLINK_WORKER_URL
      });

      if (response.data && response.data.data) {
        setDownlinks(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching downlinks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize WebSocket connection for real-time updates
  useEffect(() => {
    if (!deviceEUI) {
      return;
    }

    // Fetch initial data
    fetchDownlinks();

    // Setup WebSocket connection
    const wsUrl = process.env.NEXT_PUBLIC_DOWNLINK_WORKER_WS_URL;
    const newSocket = io(wsUrl, {
      auth: {
        apiKey: process.env.NEXT_PUBLIC_DOWNLINK_API_KEY
      },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketRef.current = newSocket;
    setConnectionStatus('connecting');

    newSocket.on('connect', () => {
      setConnectionStatus('connected');
      // Subscribe to this specific device EUI
      newSocket.emit('subscribeToEui', { eui: deviceEUI });
    });

    newSocket.on('newDownlinkData', (data: DownlinkData) => {
      // Only add if it's for our device
      if (data.devEui === deviceEUI) {
        setDownlinks((prev) => {
          // Check for duplicates by timestamp and payload
          const isDuplicate = prev.some(
            (downlink) => downlink.timestamp === data.timestamp && downlink.base64Payload === data.base64Payload
          );

          if (isDuplicate) {
            return prev;
          }

          // Add new downlink at the beginning (newest first)
          const newArr = [data, ...prev];

          // Keep only the latest 50 entries to manage memory
          if (newArr.length > 50) {
            newArr.splice(50);
          }

          return newArr;
        });
      }
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    newSocket.on('connect_error', (err) => {
      setConnectionStatus('error');
      setSocketError(err.message || 'Connection error');
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.emit('unsubscribeFromEui', { eui: deviceEUI });
        socketRef.current.disconnect();
      }
    };
  }, [deviceEUI]);

  return (
    <Box sx={{ p: 2, width: '100%', minHeight: '100%', boxSizing: 'border-box' }}>
      <Box mb={2} display="flex" alignItems="center" justifyContent="space-between">
        <Typography variant="h6">Device Downlinks</Typography>

        <Box display="flex" alignItems="center">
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
                Live Updates
              </Typography>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  ml: 1
                }}
              />
            </>
          )}
          {connectionStatus === 'disconnected' && (
            <Typography variant="body2" color="warning.main">
              Disconnected
            </Typography>
          )}
          {connectionStatus === 'error' && (
            <Typography variant="body2" color="error">
              Error: {socketError}
            </Typography>
          )}
        </Box>
      </Box>

      {isLoading && downlinks.length === 0 ? (
        <Box display="flex" justifyContent="center" alignItems="center" sx={{ py: 4 }}>
          <CircularProgress />
          <Typography variant="body2" sx={{ ml: 2 }}>
            Loading downlink data...
          </Typography>
        </Box>
      ) : downlinks.length === 0 ? (
        <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
          No downlink data received yet.
        </Typography>
      ) : (
        <Box sx={{ maxHeight: '70vh', overflowY: 'auto' }}>
          {downlinks.map((downlink, index) => (
            <DownlinkItem key={downlink._id || `${downlink.timestamp}-${downlink.base64Payload}-${index}`} downlink={downlink} />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default DeviceDownlinks;
