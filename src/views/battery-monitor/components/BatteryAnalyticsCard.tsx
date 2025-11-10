'use client';

import { Card, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  backgroundColor?: string;
}

const BatteryAnalyticsCard = ({ title, value, icon, backgroundColor }: StatsCardProps) => {
  const theme = useTheme();

  return (
    <Card
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: backgroundColor || theme.palette.background.paper,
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
        <Typography style={{ color: theme.palette.grey[200] }} variant="h4">
          {title}
        </Typography>
        {icon}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Typography style={{ color: theme.palette.grey[200] }} variant="h1">
          {value}
        </Typography>
      </div>
    </Card>
  );
};

export default BatteryAnalyticsCard;
