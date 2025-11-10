'use client';

import CustomCan from '@components/casl/CustomCan';
import { AddCircle } from 'iconsax-react';
import { Actions, Subjects } from 'types/user-permissions';
import { Box, Button, Stack, Typography, useTheme, Grid } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import React, { useEffect, useState } from 'react';
import CircularWithPath from '@components/@extended/progress/CircularWithPath';
import { StatsBar } from './components/StatsBar';
import { StatAndControlComponent } from './components/StatAndControlComponent';
import { SmartSocketParams } from 'types/smart-socket';
import AddSocketForm from 'sections/smart-socket/form/add-socket-form';
import { FormActions } from 'types/common';
import FormModal from '@components/FormModal';
import { useGetSmartSockets } from 'hooks/smart-socket/smart-socket';
import { useTableFilters } from 'hooks/useTableFilters';
import { useParams } from 'next/navigation';
import { useGetSiteByHostName } from 'hooks/site/site';
import moment from 'moment';
import SingleSocketCard from './components/SingleSocketCardComponent';

const SmartSocket = () => {
  const theme = useTheme();

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [addSocketModal, setAddSocketModal] = useState<boolean>(false);
  const { filters } = useTableFilters('smart-socket');
  // const [prevState, setPrevState] = useState<string | null>(null);
  const { id } = useParams();

  useEffect(() => {
    setLastUpdated(new Date());
  }, [filters.deviceType]);

  const params: SmartSocketParams = {
    hostName: id as string,
    tag: 'SMART SOCKET',
    typeId: filters.deviceType
  };

  const { isLoading: siteLoading, data: siteData } = useGetSiteByHostName(id as string);

  const { data: smartSocketsData, isLoading: isSmartSocketsLoading, isFetching: isFetchingSmartSockets } = useGetSmartSockets(params);

  const isLoading = isSmartSocketsLoading || siteLoading || isFetchingSmartSockets;

  const activeDevicesCount = Array.isArray(smartSocketsData)
    ? smartSocketsData.reduce((count, socket) => count + (socket.isOn ? 1 : 0), 0)
    : 0;

  return (
    <CustomCan a={Subjects.SITE} I={Actions.read} isForbidden={true}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4.5
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <AccessTimeRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} />
            <Typography variant="subtitle1" color="textSecondary">
              {lastUpdated ? moment(lastUpdated).fromNow() : '-'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Button
              variant="outlined"
              startIcon={<AddCircle size={16} />}
              onClick={() => setAddSocketModal(true)}
              sx={{
                color: theme.palette.primary.main,
                borderColor: theme.palette.primary.main,
                borderRadius: 1,
                px: 2,
                py: 1,
                textTransform: 'none',
                fontWeight: 500,
                '&:hover': {
                  bgcolor: theme.palette.primary.dark,
                  color: theme.palette.text.primary
                }
              }}
            >
              Add New Socket
            </Button>
          </Box>
        </Box>
        <StatsBar />

        <StatAndControlComponent activeDevices={activeDevicesCount} scheduledDevices={0} applicationId={siteData?.applicationId ?? ''} />

        {isLoading ? (
          <Box sx={{ p: 5 }}>
            <Stack direction="row" justifyContent="center">
              <CircularWithPath />
            </Stack>
          </Box>
        ) : smartSocketsData ? (
          <>
            <Grid container spacing={2}>
              {smartSocketsData.map((smartSocket) => (
                <Grid item xs={12} sm={6} md={3} key={smartSocket.id}>
                  <SingleSocketCard {...smartSocket} applicationId={siteData?.applicationId ?? ''} />
                </Grid>
              ))}
            </Grid>
          </>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <Typography variant="body2" color="textSecondary">
              No Smart Sockets Found
            </Typography>
          </Box>
        )}
      </Box>
      <FormModal loading={false} modalToggler={setAddSocketModal} open={addSocketModal} closeOnBackDropClick={false}>
        <AddSocketForm action={FormActions.ADD} closeModal={(value) => setAddSocketModal(value)} />
      </FormModal>
    </CustomCan>
  );
};

export default SmartSocket;
