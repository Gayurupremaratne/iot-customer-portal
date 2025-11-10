'use client';

import CustomCan from '@components/casl/CustomCan';
import { BatteryEmpty1, Strongbox2, Warning2 } from 'iconsax-react';
import { Actions, Subjects } from 'types/user-permissions';
import { Box, Stack, Typography, useTheme } from '@mui/material';
import React from 'react';
import CircularWithPath from '@components/@extended/progress/CircularWithPath';
import BatteryAnalyticsCard from './components/BatteryAnalyticsCard';
import BatteryDevices from './components/BatteryDevices';
import { useGetBatteryDevicesAnalytics } from 'hooks/battery-devices/battery-devices';
import { BatteryDeviceAnalytics } from 'types/device';

const BatteryMonitor = () => {
  const theme = useTheme();

  const { data: analyticsData, isLoading: isAnalyticsLoading } = useGetBatteryDevicesAnalytics();
  const typedAnalyticsData = analyticsData as BatteryDeviceAnalytics | undefined;

  return (
    <CustomCan a={Subjects.BATTERY_MONITOR} I={Actions.read} isForbidden={true}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 36
        }}
      >
        {/* <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <Typography variant="caption" color="textSecondary">
              Last updated at: {formatLastUpdated(lastUpdated)}
            </Typography>
          </div>
        </div> */}

        {isAnalyticsLoading ? (
          <Box sx={{ p: 5 }}>
            <Stack direction="row" justifyContent="center">
              <CircularWithPath />
            </Stack>
          </Box>
        ) : analyticsData ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <BatteryAnalyticsCard
                title={'Total Devices'}
                value={typedAnalyticsData?.totalDevices || 0}
                icon={<Strongbox2 color={theme.palette.grey[200]} variant="Outline" />}
                backgroundColor={theme.palette.info.main}
              />
              <BatteryAnalyticsCard
                title={'Normal Battery'}
                value={typedAnalyticsData?.totalOnline || 0}
                icon={<Strongbox2 color={theme.palette.grey[200]} variant="Outline" />}
                backgroundColor={theme.palette.success.main}
              />
              <BatteryAnalyticsCard
                title={'Low Battery'}
                value={typedAnalyticsData?.lowBattery || 0}
                icon={<BatteryEmpty1 color={theme.palette.grey[200]} variant="Outline" />}
                backgroundColor={theme.palette.warning.main}
              />

              <BatteryAnalyticsCard
                title={'Critical Battery'}
                value={typedAnalyticsData?.criticalBattery || 0}
                icon={<Warning2 color={theme.palette.grey[200]} variant="Outline" />}
                backgroundColor={theme.palette.error.main}
              />
            </div>
          </>
        ) : (
          <Stack alignItems="center">
            <Typography variant="body2" color="textSecondary">
              No Summary Data
            </Typography>
          </Stack>
        )}
        <BatteryDevices />
      </div>
    </CustomCan>
  );
};

export default BatteryMonitor;
