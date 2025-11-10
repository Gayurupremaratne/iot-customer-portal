'use client';

import { Card, Typography, Stack, Alert } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import StatusTag from './StatusTag';
import moment from 'moment';
import {
  Battery0Bar,
  Battery1Bar,
  Battery2Bar,
  Battery3Bar,
  Battery4Bar,
  Battery5Bar,
  Battery6Bar,
  BatteryAlert
} from '@mui/icons-material';

interface SensorCardProps {
  name: string;
  status: string;
  temperature: number;
  isSelected: boolean;
  updatedAt: string;
  batteryLevel: number;
  humidity?: number;
  onClick?: () => void;
}

const SensorCard = ({ name, status, temperature, updatedAt, isSelected, batteryLevel, humidity, onClick }: SensorCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const getTemperatureColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return mode === 'dark' ? '#60a5fa' : '#2563eb';
      case 'WARNING':
        return mode === 'dark' ? '#f59e0b' : '#d97706';
      case 'INACTIVE':
        return mode === 'dark' ? '#f87171' : '#dc2626';
      default:
        return 'grey';
    }
  };

  function getBatteryIcon(percentage: number) {
    if (percentage < 5) {
      return Battery0Bar;
    } else if (percentage < 20) {
      return Battery1Bar;
    } else if (percentage < 35) {
      return Battery2Bar;
    } else if (percentage < 50) {
      return Battery3Bar;
    } else if (percentage < 65) {
      return Battery4Bar;
    } else if (percentage < 80) {
      return Battery5Bar;
    } else if (percentage <= 100) {
      return Battery6Bar;
    }
    return BatteryAlert;
  }

  const BatteryIcon = getBatteryIcon(batteryLevel);

  return (
    <Card
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        width: '100%',
        gap: 8,
        borderLeftColor: isSelected ? getTemperatureColor(status) : undefined,
        borderLeftWidth: isSelected ? 8 : '',
        borderLeftStyle: isSelected ? 'solid' : undefined,
        transition: 'border-left 0.2s ease-in-out'
      }}
      onClick={onClick}
    >
      {/** Name and Status */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Typography style={{ color: '#9ca3af' }} variant="h5">
          {name}
        </Typography>
        <StatusTag status={status} />
      </div>
      {/** Temperature and Humidity */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Typography style={{ color: getTemperatureColor(status) }} variant="h1">
          {temperature}&deg;F
        </Typography>
        {humidity !== undefined ? (
          <Typography style={{ color: '#9ca3af' }} variant="h4">
            {humidity}% Humidity
          </Typography>
        ) : (
          <Alert
            severity="info"
            sx={{
              py: 0.5,
              '& .MuiAlert-message': {
                py: 0.5,
                fontSize: '0.875rem'
              }
            }}
          >
            Humidity data not available
          </Alert>
        )}
      </div>
      {/** Last Updated */}
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography style={{ color: '#9ca3af' }} variant="subtitle1">
          {moment(updatedAt).fromNow()}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={1}>
          <BatteryIcon color="success" fontSize="small" />
          <Typography variant="subtitle1">{`Battery: ${batteryLevel}%`}</Typography>
        </Stack>
      </Stack>
    </Card>
  );
};

export default SensorCard;
