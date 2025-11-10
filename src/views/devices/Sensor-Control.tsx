'use client';

import { MainCard } from '@components/MainCard';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  Stack,
  styled,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
  IconButton
} from '@mui/material';

import { ArrowLeft, Profile, ProgrammingArrows, Refresh, Refresh2 } from 'iconsax-react';
import React, { SyntheticEvent, useEffect, useState, useMemo } from 'react';
import { useGetDevice } from 'hooks/devices/device';
import { useParams, useRouter } from 'next/navigation';
import _ from 'lodash';
import { StyledGridOverlay } from '@components/third-party';
import { useChangeMode, useGetSensorById, useSendDownLink, useSendRefreshDownLink, useSetReportingIntervals } from 'hooks/lorawan/lorawan';
import { DownLinkParams } from 'types/device-control';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import LoadingButton from '@components/@extended/LoadingButton';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { Fab } from '@mui/material';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { useGetSiteByHostName } from 'hooks/site/site';
import { Sensors, SensorsOff } from '@mui/icons-material';
import DeviceUplinks from './DeviceUplinks';
import { differenceInMinutes } from 'date-fns';
import {
  Battery0Bar,
  Battery1Bar,
  Battery2Bar,
  Battery3Bar,
  Battery4Bar,
  Battery5Bar,
  Battery6Bar,
  BatteryAlert,
  PowerOff,
  PowerOutlined,
  ContentCopy
} from '@mui/icons-material';
import { enqueueSnackbar } from 'notistack';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { useDeviceWebSocket } from 'hooks/device-websocket/useDeviceWebSocket';

export const TableWrapper = styled('div')(() => ({
  '.header': {
    position: 'sticky',
    zIndex: 1,
    width: 'fit-content'
  },
  '& th[data-sticky-td]': {
    position: 'sticky',
    zIndex: '5 !important'
  }
}));

const SensorControls = () => {
  const { user } = useAuthStore();
  const [open, setOpen] = useState<boolean>(false);
  const [deviceOptionTab, setDeviceOptionTab] = useState<string>('device-settings');
  const [loading, setLoading] = useState(false);
  const [modalText, setModalText] = useState<string>();
  const [command, setCommand] = useState<string>();
  const [interval, setInterval] = useState<string>('');
  const [error, setError] = useState(false);
  const theme = useTheme();
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const params = useParams();
  const { sensorId, id } = params;
  const SendRefreshDownLink = useSendRefreshDownLink();
  const router = useRouter();
  const [eui, setEui] = useState<string>();

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const { isLoading, isFetching, isFetched, data: device } = useGetDevice(sensorId as string, !_.isEmpty(sensorId), true);
  const { data: siteData, isLoading: isSiteDataLoading } = useGetSiteByHostName(id as string);

  const { mutate: setIntervals } = useSetReportingIntervals(logActivityChange);

  const { isFetching: deviceSettingsFetching, data } = useGetSensorById(eui, !!eui && isFetched);

  const SendDownlink = useSendDownLink(logActivityChange);
  const ChangeMode = useChangeMode(logActivityChange);

  if (device && siteData?.applicationId) {
    device.applicationId = siteData.applicationId;
  }

  const [mode, setMode] = useState<boolean>(data?.tstatMode ?? false);
  const [realtimeData, setRealtimeData] = useState<any>(null);

  // WebSocket connection for real-time sensor data updates
  useDeviceWebSocket({
    devEUI: device?.deviceEUI || '',
    dataType: 'SENSOR',
    userId: user?.id || '',
    enabled: !!device?.deviceEUI && !!user?.id && deviceOptionTab === 'device-settings',
    onDataUpdate: (newData) => {
      // Update UI directly with WebSocket data for faster response
      setRealtimeData(newData);
      // Also update state variables that might have changed
      setMode(newData?.tstatMode ?? mode);
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
    }
  });

  useEffect(() => {
    if (device && device.deviceEUI) {
      setEui(device.deviceEUI);
    }
  }, [device]);

  // Create merged data that prioritizes realtime WebSocket data over API data
  const mergedData = useMemo(() => {
    return realtimeData
      ? {
          ...data,
          ...realtimeData,
          // Ensure nested objects are properly merged
          data: {
            ...data?.data,
            ...realtimeData?.data
          }
        }
      : data;
  }, [data, realtimeData]);

  const handleDeviceOptionChange = (_event: SyntheticEvent, newValue: string) => {
    setDeviceOptionTab(newValue);
  };

  const SendCommand = (command: string) => {
    if (!user) {
      console.error('User not authenticated');
      return;
    }

    const downLinkParams: DownLinkParams = {
      devicEUi: device?.deviceEUI ?? '',
      applicationId: device?.applicationId as string,
      mode: 'basic'
    };

    let downlinkPayload: any = {};
    if (command === 'systemOnOff') {
      downlinkPayload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        command,
        permission: mode ? 'basic' : 'tstat',
        status: mergedData?.data.system_status === 'on' ? 'off' : 'on'
      };
    } else if (command === 'reboot') {
      downlinkPayload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        command,
        permission: mode ? 'basic' : 'tstat'
      };
    } else if (command === 'reportingInterval') {
      if (!interval || isNaN(Number(interval)) || Number(interval) < 1 || Number(interval) > 10) {
        setError(true);
        return;
      }

      const payload = [
        {
          devEui: device?.deviceEUI,
          applicationId: siteData?.applicationId,
          deviceProfileId: device?.deviceProfileId,
          interval: Number(interval),
          unitNumber: device?.unitNumber
        }
      ];

      setIntervals({ user, payload, description: `Set reporting interval to ${interval} minutes` });
      return;
    } else if (command === 'queryCurrentStatus') {
      SendRefreshDownLink.mutateAsync({ params: downLinkParams, payload: {} });
      return;
    }

    SendDownlink.mutateAsync({
      user,
      params: downLinkParams,
      payload: downlinkPayload,
      description: `Set ${command} to ${downlinkPayload}`
    }).then(() => {
      setOpen(false);
    });
  };

  const handleAlertConfirm = () => {
    if (!user) {
      console.error('User is not authenticated');
      return;
    }

    if (command === 'controlMode') {
      const payload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        devEUI: device?.deviceEUI,
        applicationId: device?.applicationId,
        mode: !mode
      };

      ChangeMode.mutateAsync({ user, payload, description: `Set control mode to ${!mode}` }).then(() => {
        setMode(!mode);
        setOpen(false);
      });
    }

    if (command === 'reboot') {
      SendCommand('reboot');
    }

    if (command === 'systemOnOff') {
      SendCommand('systemOnOff');
    }
  };

  const handleClose = () => {
    setOpen(!open);
  };

  if (isLoading || isFetching || deviceSettingsFetching || isSiteDataLoading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  const date = mergedData?.data.time ? new Date(mergedData?.data.time) : new Date();
  const formattedDateTime = formatDateTime(date, 'datetime');

  const handleIntervalChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    setInterval(newValue);

    if (!_.isEmpty(newValue)) {
      if (isNaN(Number(newValue)) || Number(newValue) < 1 || Number(newValue) > 10) {
        setError(true);
      } else {
        setError(false);
      }
    } else {
      setError(false);
    }
  };

  const onCancel = () => {
    setInterval('');
    setError(false);
  };

  const getDeviceStatus = () => {
    if (!mergedData?.updatedAt) {
      return 'off';
    }
    const lastUpdateTime = new Date(mergedData.updatedAt);
    const currentTime = new Date();
    const timeDifference = differenceInMinutes(currentTime, lastUpdateTime);
    return timeDifference <= 10 ? 'on' : 'off';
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

  return (
    <CustomCan a={Subjects.DEVICE} I={Actions.read} isForbidden={false}>
      <>
        <MainCard border={false}>
          <Box sx={{ width: '100%', paddingTop: '20px', paddingBottom: '10px' }} alignItems="center" justifyContent="center">
            <Stack direction={'row'} spacing={2} padding={2} alignItems="center">
              <Fab
                color="primary"
                aria-label="Back"
                size="small"
                onClick={() => {
                  router.back();
                }}
              >
                <ArrowLeft style={{ fontSize: '1.3rem' }} />
              </Fab>
              <Typography variant="h3">{device?.name ?? '-'}</Typography>
            </Stack>

            <Stack direction={'row'} spacing={2} padding={2} alignItems="center">
              <Tabs value={deviceOptionTab} onChange={handleDeviceOptionChange} variant="scrollable" scrollButtons="auto">
                <Tab label="Device Settings" icon={<Profile />} value="device-settings" iconPosition="start" />
                <Tab label="Device Uplink" icon={<Profile />} value="device-uplink" iconPosition="start" />
              </Tabs>
            </Stack>

            {deviceOptionTab === 'device-uplink' && <DeviceUplinks deviceEUI={device?.deviceEUI ?? ''} />}

            {deviceOptionTab === 'device-settings' && (
              <>
                <Stack alignItems="center" justifyContent="space-between" direction={matchDownXS || matchDownSM ? 'column' : 'row'}>
                  <Stack
                    direction={matchDownXS || matchDownSM ? 'column' : 'row'}
                    spacing={2}
                    paddingLeft={3}
                    paddingRight={1}
                    alignItems="center"
                    justifyContent="center"
                  ></Stack>

                  <Stack spacing={2} paddingRight={3} direction="row">
                    <Tooltip arrow title="Refresh">
                      <LoadingButton
                        loading={loading}
                        loadingPosition={'center'}
                        onClick={() => {
                          setLoading(true);
                          SendCommand('queryCurrentStatus');
                          setTimeout(() => {
                            setLoading(false);
                          }, 5000);
                        }}
                        startIcon={<Refresh />}
                        variant="contained"
                      >
                        Refresh
                      </LoadingButton>
                    </Tooltip>
                    <Tooltip arrow title="Reboot">
                      <Button
                        color="error"
                        onClick={() => {
                          setModalText('Are you sure you want to reboot the system ?');
                          setCommand('reboot');
                          setOpen(true);
                        }}
                        size="medium"
                        startIcon={<Refresh2 />}
                        variant="contained"
                        disabled={!device?.applicationId}
                      >
                        Reboots
                      </Button>
                    </Tooltip>
                    <Tooltip arrow title="Switch Off/On">
                      <Button
                        color={mergedData?.data?.system_status === 'on' ? 'primary' : 'error'}
                        onClick={() => {
                          setModalText(
                            `Are you sure you want to ${mergedData?.data?.system_status === 'on' ? 'switch off' : 'switch on'} the system ?`
                          );
                          setCommand('systemOnOff');
                          setOpen(true);
                        }}
                        size="medium"
                        startIcon={mergedData?.data?.system_status === 'on' ? <SensorsOff /> : <Sensors />}
                        variant="contained"
                        disabled={!device?.applicationId}
                      >
                        {mergedData?.data?.system_status === 'on' ? 'Switch Off' : 'Switch On'}
                      </Button>
                    </Tooltip>
                  </Stack>
                </Stack>
              </>
            )}
          </Box>
          <div>
            {deviceOptionTab === 'device-settings' && (
              <>
                <Grid item xs={12}>
                  <MainCard>
                    <Stack spacing={2.5}>
                      <Grid>
                        <List
                          sx={{
                            display: 'flex',
                            flexDirection: matchDownSM ? 'column' : 'row',
                            width: '100%',
                            alignItems: 'flex-start'
                          }}
                        >
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Device Status</Typography>}
                              secondary={
                                <Typography variant="subtitle1">
                                  <Chip
                                    label={capitalizeFirstLetter(getDeviceStatus())}
                                    color={getDeviceStatus() === 'on' ? 'success' : 'error'}
                                  />
                                </Typography>
                              }
                            />
                          </ListItem>

                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary"> Temperature</Typography>}
                              secondary={
                                <Typography variant="h1">
                                  {(() => {
                                    if (mergedData?.data.temperature) {
                                      return `${mergedData.data.temperature.toFixed(1)} °F`;
                                    }
                                    if (mergedData?.data?.temperature_chn1) {
                                      return `${mergedData.data.temperature_chn1} °F`;
                                    }
                                    return '-';
                                  })()}
                                </Typography>
                              }
                            />
                          </ListItem>
                          {mergedData?.data.humidity && (
                            <ListItem>
                              <ListItemText
                                primary={<Typography color="text.secondary">Humidity</Typography>}
                                secondary={<Typography variant="h1">{mergedData.data.humidity.toFixed(1) + ' %'}</Typography>}
                              />
                            </ListItem>
                          )}
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Last Updated</Typography>}
                              secondary={
                                <Typography variant="h5">
                                  {!_.isEmpty(mergedData?.data.time)
                                    ? `${formattedDateTime} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`
                                    : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                        </List>
                      </Grid>
                    </Stack>
                    <Stack spacing={2.5}>
                      <Grid>
                        <List
                          sx={{
                            display: 'flex',
                            flexDirection: matchDownSM ? 'column' : 'row',
                            width: '100%',
                            alignItems: 'flex-start'
                          }}
                        >
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">EUI</Typography>}
                              secondary={
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <Typography variant="h5">{device?.deviceEUI ?? '-'}</Typography>
                                  {device?.deviceEUI && (
                                    <Tooltip title="Copy EUI">
                                      <IconButton
                                        size="small"
                                        onClick={() => {
                                          navigator.clipboard.writeText(device.deviceEUI);
                                          enqueueSnackbar('EUI copied to clipboard', { variant: 'success' });
                                        }}
                                      >
                                        <ContentCopy fontSize="small" />
                                      </IconButton>
                                    </Tooltip>
                                  )}
                                </Stack>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Power Status</Typography>}
                              secondary={
                                <Stack direction="row" alignItems="center" spacing={1}>
                                  {mergedData?.externalPowerSource ? (
                                    <>
                                      <PowerOutlined fontSize="small" />
                                      <Typography variant="h5">Plug In</Typography>
                                    </>
                                  ) : mergedData?.externalPowerSource === false ? (
                                    <>
                                      {React.createElement(getBatteryIcon(mergedData?.batteryLevel || 0), {
                                        fontSize: 'small',
                                        color: 'success'
                                      })}
                                      <Typography variant="h5">{`Battery: ${mergedData?.batteryLevel}%`}</Typography>
                                    </>
                                  ) : (
                                    <>
                                      <PowerOff fontSize="small" />
                                      <Typography variant="h5">No Power</Typography>
                                    </>
                                  )}
                                </Stack>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Reporting Interval</Typography>}
                              secondary={
                                <Typography variant="h5">
                                  {mergedData?.reportingInterval
                                    ? `${mergedData.reportingInterval} minute${mergedData.reportingInterval > 1 ? 's' : ''}`
                                    : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                        </List>
                      </Grid>
                    </Stack>
                  </MainCard>
                </Grid>
                <Grid container spacing={1} padding={1}>
                  <Grid item xs={12} sm={4} md={4} lg={4}>
                    <MainCard>
                      <InputLabel sx={{ paddingBottom: 2 }}>Reporting Interval :</InputLabel>

                      <Stack direction="row" alignContent="center" justifyContent="center">
                        <TextField
                          fullWidth
                          placeholder="Enter time in minutes"
                          value={interval}
                          onChange={handleIntervalChange}
                          error={error}
                          helperText={error ? 'Please enter a number between 1 and 10' : ''}
                        />
                      </Stack>

                      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={2} mt={5}>
                        <Button variant="outlined" color="secondary" size="small" onClick={onCancel}>
                          Cancel
                        </Button>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => SendCommand('reportingInterval')}
                          disabled={!device?.applicationId || error}
                        >
                          Save
                        </Button>
                      </Stack>
                    </MainCard>
                  </Grid>
                </Grid>
                <AlertDeleteModal
                  buttonFunction={handleAlertConfirm}
                  handleClose={handleClose}
                  icon={command === 'reboot' ? <Refresh2 /> : <ProgrammingArrows />}
                  primaryBtnText={command === 'reboot' ? 'Reboot' : 'Save'}
                  headerText={modalText as string}
                  open={open}
                />
              </>
            )}
          </div>
        </MainCard>
      </>
    </CustomCan>
  );
};

export default SensorControls;
