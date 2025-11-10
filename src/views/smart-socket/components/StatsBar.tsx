'use client';

import { Card, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import React from 'react';
import { Flash } from 'iconsax-react';
import { useGetSmartSocketEnergy } from 'hooks/smart-socket/smart-socket';
import { useParams } from 'next/navigation';

export const StatsBar = () => {
  const theme = useTheme();
  const params = useParams();
  const id = params?.id as string;

  const { data: smartSocketEnergy } = useGetSmartSocketEnergy({ hostname: id as string });

  return (
    <Card
      style={{
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        backgroundColor: theme.palette.background.paper
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Flash color={theme.palette.primary.light} variant="Bold" />
          <Typography variant="h4">Energy Usage</Typography>
        </div>
        {/* <Chip
            size="small"
            label={changeText}
            sx={{
              bgcolor: theme.palette.mode === 'dark' ? '#11351d' : '#e6f4ea',
              color: theme.palette.success.main,
              fontWeight: 600
            }}
          /> */}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ textAlign: 'center', width: '33.33%' }}>
          <Typography variant="h2">{smartSocketEnergy?.today ?? '0'} kWh</Typography>
          <Typography variant="subtitle1" color="textSecondary">
            Today
          </Typography>
        </div>
        <div style={{ textAlign: 'center', width: '33.33%' }}>
          <Typography variant="h2">{smartSocketEnergy?.thisWeek ?? '0'} kWh</Typography>
          <Typography variant="subtitle1" color="textSecondary">
            This Week
          </Typography>
        </div>
        <div style={{ textAlign: 'center', width: '33.33%' }}>
          <Typography variant="h2">{smartSocketEnergy?.thisMonth ?? '0'} kWh</Typography>
          <Typography variant="subtitle1" color="textSecondary">
            This Month
          </Typography>
        </div>
      </div>
    </Card>
  );
};
