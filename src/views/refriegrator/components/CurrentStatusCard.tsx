/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { Card, Typography, useTheme } from '@mui/material';
import { TickCircle } from 'iconsax-react';

interface CurrentStatusCardProps {
  status: string;
}

const CurrentStatusCard = ({ status }: CurrentStatusCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'column',
        padding: 4,
        gap: 10,
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        width: {
          xs: '100%',
          md: '33%'
        }
      }}
    >
      <Typography variant="h3">Current Status</Typography>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center', justifyContent: 'center' }}>
        <TickCircle size="32" color="#0ca470" variant="Bold" />
        <Typography variant="h5" color={'#6b7280'}>
          Operating Normally
        </Typography>
      </div>
    </Card>
  );
};

export default CurrentStatusCard;
