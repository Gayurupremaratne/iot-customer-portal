'use client';

import { Card, Typography } from '@mui/material';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import { ArrowDown, ArrowUp } from 'iconsax-react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  deviation: string;
  positive?: boolean;
  deviationDirection?: 'up' | 'down';
  onClick?: () => void;
}

const SensorCard = ({ title, value, positive, icon, deviation, deviationDirection, onClick }: StatsCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const [selected, setSelected] = useState(false);

  const handleClick = () => {
    setSelected((prev) => !prev);
    onClick?.();
  };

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
      onClick={handleClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        width: '25%',
        flex: '0 0 25%',
        gap: 8,
        transition: 'border 0.15s ease-in-out',
        cursor: onClick ? 'pointer' : 'default',
        border: selected
          ? `2px solid ${positive === true ? (mode === 'dark' ? '#a7f3d0' : '#064e3b') : positive === false ? (mode === 'dark' ? '#f87171' : '#dc2626') : theme.palette.primary.main}`
          : '2px solid transparent'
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
        <Typography variant="h1" style={{ color: theme.palette.error.main }}>
          {value}
        </Typography>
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
