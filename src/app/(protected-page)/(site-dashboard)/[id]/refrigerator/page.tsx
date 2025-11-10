'use client';

import { Box, Tab, Tabs, Typography } from '@mui/material';
import { useState } from 'react';
import RefridegeratorDashboard from './dashboard/page';
import RefridegeratorConfiguration from './configuration/page';

const RefrigeratorPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  return (
    <div style={{ paddingInline: 3, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div>
        <Typography variant="h2">Refrigerator Monitoring System</Typography>
      </div>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={handleChange} aria-label="incident tabs">
          <Tab label="Dashboard" value="dashboard" />
          <Tab label="Configuration" value="configuration" />
        </Tabs>
      </Box>
      <div>
        {activeTab === 'dashboard' && <RefridegeratorDashboard />}
        {activeTab === 'configuration' && <RefridegeratorConfiguration />}
      </div>
    </div>
  );
};

export default RefrigeratorPage;
