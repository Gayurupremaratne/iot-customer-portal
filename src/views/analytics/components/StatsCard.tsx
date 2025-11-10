'use client';

import { Card, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { ArrowDown, ArrowUp } from 'iconsax-react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  deviation: string;
  positive?: boolean;
  deviationDirection?: 'up' | 'down';
}

const SensorCard = ({ title, value, positive, icon, deviation, deviationDirection }: StatsCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const getDeviationColor = (positive: boolean) => {
    switch (positive) {
      case true:
        return mode === 'dark' ? '#a7f3d0' : '#064e3b';
      case false:
        return mode === 'dark' ? '#f87171' : '#dc2626';
      default:
        return 'grey';
    }
  };

  return (
    <Card
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        width: '100%',
        gap: 8,
        transition: 'border-left 0.2s ease-in-out'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Typography style={{ color: '#9ca3af' }} variant="h5">
          {title}
        </Typography>
        {icon}
      </div>
      {/** Temperature and Humidity */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Typography variant="h1">{value}</Typography>
      </div>
      {/** Last Updated */}
      {(deviationDirection !== undefined && positive !== undefined && (
        <div style={{ display: 'flex', flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          {deviationDirection === 'up' ? (
            <ArrowUp size={16} color={getDeviationColor(positive)} />
          ) : (
            <ArrowDown size={16} color={getDeviationColor(positive)} />
          )}
          <Typography style={{ color: getDeviationColor(positive) }} variant="subtitle1">
            {deviation}
          </Typography>
        </div>
      )) || (
        <Typography style={{ color: '#9ca3af' }} variant="subtitle1">
          {deviation}
        </Typography>
      )}
    </Card>
  );
};

export default SensorCard;
