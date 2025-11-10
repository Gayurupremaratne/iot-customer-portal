'use client';
import { MainCard } from '@components/MainCard';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  styled,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

import { ArrowLeft, Profile, ProgrammingArrows, Refresh, Refresh2, RefreshCircle } from 'iconsax-react';
import React, { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import GeneralSettings from '../../sections/device/device-control/forms/General-Settings';
import TemperatureModeForm from '../../sections/device/device-control/forms/Temperature-Mode';
import { useGetDevice } from 'hooks/devices/device';
import { useParams, useRouter } from 'next/navigation';
import _ from 'lodash';
import { StyledGridOverlay } from '@components/third-party';
import FanModeForm from 'sections/device/device-control/forms/Fan-Mode';
import {
  useChangeMode,
  useGetDeviceSettings,
  useSendDownLink,
  useSendRefreshDownLink,
  useSendRelayAssist,
  useSetCentralized
} from 'hooks/lorawan/lorawan';
import { DownLinkParams } from 'types/device-control';
import { capitalizeFirstLetter, formatDateTime, formatTimeWithTimezone } from 'utils/formatter';
import LoadingButton from '@components/@extended/LoadingButton';
import AlertDeleteModal from '@components/AlertDeleteModal';
import TargetTemperatureForm from 'sections/device/device-control/forms/Target-Temperature';
import { Fab } from '@mui/material';
import DeviceMappings from 'sections/device/device-mapping/Device-Mapping';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { useGetSiteByHostNameWithoutStale } from 'hooks/site/site';
import { Sensors, SensorsOff } from '@mui/icons-material';
import OccControl from 'sections/device/occ-control/OccControl';
import DeviceUplinks from './DeviceUplinks';
import Dlc3UnitSettings, { Dlc3UnitSettingsProps } from 'views/site/Dlc3-Unit-Settings';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import DeviceDownlinks from './DeviceDownlinks';
import moment from 'moment';
import { useDeviceWebSocket } from 'hooks/device-websocket/useDeviceWebSocket';
import { RecentDownlinks } from 'components';
import { InitializeSocketWithHandlers } from 'utils/webSocketInitializer';
import { Socket } from 'socket.io-client';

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

const DeviceControls = () => {
  const params = useParams();
  const theme = useTheme();
  const { user } = useAuthStore();
  const router = useRouter();
  const { deviceId, id } = params;

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const [open, setOpen] = useState<boolean>(false);
  const [value, setValue] = useState<string>('device-mapping');
  const [deviceOptionTab, setDeviceOptionTab] = useState<string>('device-settings');
  const [loading, setLoading] = useState(false);
  const [loadingType, setLoadingType] = useState<string>();
  const [relayAssistLoading, setRelayAssistLoading] = useState(false);
  const [eui, setEui] = useState<string>();
  const [modalText, setModalText] = useState<string>();
  const [command, setCommand] = useState<string>();
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const SendRefreshDownLink = useSendRefreshDownLink();
  const SetCentralized = useSetCentralized(logActivityChange);
  const ChangeMode = useChangeMode(logActivityChange);
  const SendDownlink = useSendDownLink(logActivityChange);
  const SendRelayAssist = useSendRelayAssist(logActivityChange);

  const {
    isLoading,
    isFetching,
    isFetched,
    data: device
  } = useGetDevice(deviceId as string, !_.isEmpty(deviceId), deviceOptionTab === 'device-settings');
  const { data: siteData, isLoading: isSiteDataLoading } = useGetSiteByHostNameWithoutStale(id as string);

  const {
    isLoading: deviceLoading,
    data,
    refetch: refetchSettings
  } = useGetDeviceSettings(eui, !!eui && isFetched && deviceOptionTab === 'device-settings');

  if (device && siteData?.applicationId) {
    device.applicationId = siteData.applicationId;
  }

  const [mode, setMode] = useState<boolean>(data?.tstatMode ?? false);
  const [centralized, setCentralized] = useState<boolean>(data?.centralizedEnabled ?? false);
  const [realtimeData, setRealtimeData] = useState<any>(null);
  const [mergedData, setMergedData] = useState<any>(null);

  const LORAWAN_WS_URL = process.env.LORAWAN_WS_URL || '';

  const [loraErrorMessage, setLoraErrorMessage] = useState<string | null>(null);
  const [isLoraSocketConnected, setIsLoraSocketConnected] = useState<boolean>(false);
  const [loraSocket, setLoraSocket] = useState<Socket | null>(null);
  const [wsLoraData, setWsLoraData] = useState<any>([]);
  // WebSocket connection for real-time device data updates
  useDeviceWebSocket({
    devEUI: device?.deviceEUI || '',
    dataType: 'TSTAT',
    userId: user?.id || '',
    enabled: !!device?.deviceEUI && !!user?.id && deviceOptionTab === 'device-settings',
    onDataUpdate: (newData) => {
      // Update UI directly with WebSocket data for faster response
      setRealtimeData(newData);
      // Also update state variables that might have changed
      setMode(newData?.tstatMode ?? mode);
      setCentralized(newData?.centralizedEnabled ?? centralized);
    },
    onError: (error) => {
      console.error('WebSocket error:', error);
    }
  });

  useEffect(() => {
    // Exit socket connection attempt
    const cleanups: (() => void)[] = [];

    if (!id || !user?.id) {
      return () => {
        cleanups.forEach((fn) => fn());
      };
    }

    // Lora socket connection
    if (LORAWAN_WS_URL) {
      const { socket, cleanup } = InitializeSocketWithHandlers({
        userId: user.id,
        wsUrl: LORAWAN_WS_URL,
        event: 'downlinkSubscribed',
        onStatusChange: (status: string, errorMsg: string) => {
          setIsLoraSocketConnected(status === 'connected');
          if (errorMsg) {
            setLoraErrorMessage(loraErrorMessage);
            console.error(errorMsg);
          } else if (status === 'connected') {
            setLoraErrorMessage(null);
          }
        }
      });

      setLoraSocket(socket);

      cleanups.push(cleanup);
    }

    // Both sockets disconnect after connection
    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [id, user?.id, LORAWAN_WS_URL]);

  useEffect(() => {
    if (loraSocket && isLoraSocketConnected && id) {
      const debounceDelay = 500;
      const debounceTimer = setTimeout(() => {
        loraSocket.emit('logSubscribeToDownlinks', { devEUI: device?.deviceEUI });
      }, debounceDelay);

      const handleLoraData = (data: any) => {
        // Extract commands array from the data structure [eventType, payload]
        const commands = data.commands ? data.commands : [];

        setWsLoraData(commands);
      };

      loraSocket.on('deviceStatus', handleLoraData);

      return () => {
        clearTimeout(debounceTimer);
        loraSocket.off('downlinkStatusUpdate', handleLoraData);
      };
    }
  }, [loraSocket, isLoraSocketConnected, id]);

  useEffect(() => {
    if (eui) {
      refetchSettings();
      setWsLoraData([]);
    }
  }, [eui]);

  // Update merged data when API data or realtime data changes
  useEffect(() => {
    const newMergedData = realtimeData
      ? {
          ...data,
          ...realtimeData,
          // Ensure nested objects are properly merged
          data: {
            ...data?.data,
            ...realtimeData?.data
          },
          configData: {
            ...data?.configData,
            ...realtimeData?.configData
          },
          ductData: {
            ...data?.ductData,
            ...realtimeData?.ductData
          },
          remoteSensorData: {
            ...data?.remoteSensorData,
            ...realtimeData?.remoteSensorData
          }
        }
      : data;

    setMergedData(newMergedData);
  }, [data, realtimeData]);

  useEffect(() => {
    setMode(mergedData?.tstatMode ?? false);
    setCentralized(mergedData?.centralizedEnabled ?? false);
  }, [mergedData]);

  useEffect(() => {
    if (device && device.deviceEUI) {
      setEui(device.deviceEUI);
    }
  }, [device]);

  // Format current time based on site timezone
  const formattedTime = useMemo(() => {
    return formatTimeWithTimezone(siteData?.serverTimezone || '');
  }, [siteData?.serverTimezone]);

  // Format current local time
  const localTime = useMemo(() => {
    return formatDateTime(new Date(), 'datetime-no-seconds');
  }, []);

  const handleChange = (_event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const handleDeviceOptionChange = (_event: SyntheticEvent, newValue: string) => {
    setDeviceOptionTab(newValue);
  };

  const SendCommand = (command: string) => {
    if (!user) {
      console.error('User is not authenticated');
      return;
    }

    const params: DownLinkParams = {
      devicEUi: device?.deviceEUI ?? '',
      applicationId: device?.applicationId as string,
      mode: 'basic'
    };

    let payload: any = {};

    if (command === 'systemOnOff') {
      payload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        command,
        permission: mode ? 'basic' : 'tstat',
        status: mergedData?.data.system_status === 'on' ? 'off' : 'on'
      };
    } else {
      payload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        command,
        permission: mode ? 'basic' : 'tstat'
      };
    }

    if (command === 'queryCurrentStatus') {
      SendRefreshDownLink.mutateAsync({ params, payload });
    } else {
      let description = '';

      if (command === 'systemOnOff') {
        const newStatus = mergedData?.data.system_status === 'on' ? 'off' : 'on';
        description = `Turn system ${newStatus} for unit ${payload?.unitNumber}`;
      } else if (command === 'reboot') {
        description = `Reboot system for unit ${payload?.unitNumber}`;
      } else {
        description = `Send ${command} command to unit ${payload?.unitNumber}`;
      }

      SendDownlink.mutateAsync({ user, params, payload, description }).then(() => {
        setOpen(false);
      });
    }
  };

  const handleAlertConfirm = () => {
    if (!user) {
      console.error('User not authenticated');
      return;
    }

    if (command === 'controlMode') {
      const payload = {
        devEUI: device?.deviceEUI,
        applicationId: device?.applicationId,
        mode: !mode,
        hostName: device?.hostName,
        unitNumber: device?.unitNumber
      };

      ChangeMode.mutateAsync({ user, payload, description: `Set control mode to ${!mode ? 'tstat' : 'relay'}` }).then(() => {
        setMode(!mode);
        setOpen(false);
      });
    }

    if (command === 'centralized') {
      const payload = {
        hostName: device?.hostName,
        unitNumber: device?.unitNumber,
        tstatEUI: device?.deviceEUI,
        siteId: device?.applicationId,
        status: !centralized
      };

      SetCentralized.mutateAsync({ user, payload, description: `Set mode to ${!centralized ? 'centralized' : 'distributed'}` }).then(() => {
        setCentralized(!centralized);
        setOpen(false);
      });
    }

    if (command === 'reboot') {
      SendCommand('reboot');
    }

    if (command === 'systemOnOff') {
      SendCommand('systemOnOff');
    }

    if (command === 'switchToInternalSensor') {
      SendCommand('switchToInternalSensor');
    }
  };

  const handleClose = () => {
    setOpen(!open);
  };

  if (isLoading || isFetching || deviceLoading || isSiteDataLoading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  const getTempControlMode = (mode: string) => {
    switch (mode) {
      case 'auto':
        return <Chip label="Auto" color="primary" variant="outlined" />;
      case 'cool':
      case 'auto/cool':
        return <Chip label={mode} color="primary" variant="outlined" />;
      case 'heat':
      case 'auto/heat':
        return <Chip label={mode} color="error" variant="outlined" />;
      case 'em heat':
        return <Chip label="Emergency Heat" color="error" variant="outlined" />;
      default:
        return mode;
    }
  };

  return (
    <CustomCan a={Subjects.DEVICE} I={Actions.read} isForbidden={false}>
      <>
        <MainCard border={false}>
          {/* Status Indicators */}
          <Box sx={{ paddingTop: '10px', paddingX: 2 }}></Box>

          <Box sx={{ width: '100%', paddingTop: '20px', paddingBottom: '10px' }} alignItems="center" justifyContent="center">
            <Stack direction="row" spacing={2} padding={2} alignItems="center" justifyContent="space-between">
              {/* Left: Fab + Typography */}
              <Stack direction="row" spacing={2} alignItems="center">
                <Fab
                  color="primary"
                  aria-label="Back"
                  size="small"
                  onClick={() => {
                    setEui(undefined);
                    setMode(false);
                    setCentralized(false);
                    router.back();
                  }}
                >
                  <ArrowLeft style={{ fontSize: '1.3rem' }} />
                </Fab>

                <Typography variant="h3">{device?.name ?? 'Test Device'}</Typography>
              </Stack>
              <Stack style={{ alignSelf: 'center', justifySelf: 'center' }}>
                <RecentDownlinks commands={wsLoraData} />
              </Stack>
            </Stack>

            {/* Recent Downlinks Section */}

            <Stack direction={'row'} spacing={2} padding={2} alignItems="center">
              <Tabs value={deviceOptionTab} onChange={handleDeviceOptionChange} variant="scrollable" scrollButtons="auto">
                <Tab label="Device Settings" icon={<Profile />} value="device-settings" iconPosition="start" />
                <Tab label="Device Uplink" icon={<Profile />} value="device-uplink" iconPosition="start" />
                <Tab label="Device Downlink" icon={<ProgrammingArrows />} value="device-downlink" iconPosition="start" />
                <Tab label="Unit Settings" icon={<Profile />} value="unit-settings" iconPosition="start" />
              </Tabs>
            </Stack>

            {deviceOptionTab === 'device-uplink' && <DeviceUplinks deviceEUI={device?.deviceEUI ?? ''} />}

            {deviceOptionTab === 'device-downlink' && <DeviceDownlinks deviceEUI={device?.deviceEUI ?? ''} />}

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
                  >
                    <Stack direction="row" alignItems="center" justifyContent="center" spacing={2}>
                      <Tooltip arrow title="Relay">
                        <LoadingButton
                          loading={loadingType === 'relay' && loading}
                          loadingPosition={'center'}
                          onClick={() => {
                            if (user) {
                              setLoading(true);
                              setLoadingType('relay');
                              const payload = {
                                devEUI: device?.deviceEUI,
                                applicationId: device?.applicationId,
                                mode: false,
                                hostName: device?.hostName,
                                unitNumber: device?.unitNumber
                              };

                              ChangeMode.mutateAsync({
                                user,
                                payload,
                                description: `Set control mode to ${!mode ? 'tstat' : 'relay'}`
                              }).then(() => {
                                setLoading(false);
                              });
                            }
                          }}
                          variant={!mode ? 'contained' : 'outlined'}
                        >
                          DLC
                        </LoadingButton>
                      </Tooltip>

                      <Tooltip arrow title="Tstat">
                        <LoadingButton
                          loading={loadingType === 'tstat' && loading}
                          loadingPosition={'center'}
                          onClick={() => {
                            if (user) {
                              setLoading(true);
                              setLoadingType('tstat');
                              const payload = {
                                devEUI: device?.deviceEUI,
                                applicationId: device?.applicationId,
                                mode: true,
                                hostName: device?.hostName,
                                unitNumber: device?.unitNumber
                              };

                              ChangeMode.mutateAsync({
                                user,
                                payload,
                                description: `Set control mode to ${!mode ? 'tstat' : 'relay'}`
                              }).then(() => {
                                setLoading(false);
                              });
                            }
                          }}
                          variant={mode ? 'contained' : 'outlined'}
                        >
                          MAN
                        </LoadingButton>
                      </Tooltip>

                      <Tooltip arrow title="Distributed">
                        <LoadingButton
                          loading={loadingType === 'distributed' && loading}
                          loadingPosition={'center'}
                          onClick={() => {
                            if (user) {
                              setLoading(true);
                              setLoadingType('distributed');
                              const payload = {
                                hostName: device?.hostName,
                                unitNumber: device?.unitNumber,
                                tstatEUI: device?.deviceEUI,
                                siteId: device?.applicationId,
                                status: false
                              };

                              SetCentralized.mutateAsync({
                                user,
                                payload,
                                description: `Set mode to ${!centralized ? 'centralized' : 'distributed'}`
                              }).then(() => {
                                setLoading(false);
                              });
                            }
                          }}
                          variant={!centralized ? 'contained' : 'outlined'}
                        >
                          Distributed
                        </LoadingButton>
                      </Tooltip>

                      <Tooltip arrow title="Centralized">
                        <LoadingButton
                          loading={loadingType === 'centralized' && loading}
                          loadingPosition={'center'}
                          onClick={() => {
                            if (user) {
                              setLoading(true);
                              setLoadingType('centralized');
                              const payload = {
                                hostName: device?.hostName,
                                unitNumber: device?.unitNumber,
                                tstatEUI: device?.deviceEUI,
                                siteId: device?.applicationId,
                                status: true
                              };

                              SetCentralized.mutateAsync({
                                user,
                                payload,
                                description: `Set mode to ${!centralized ? 'centralized' : 'distributed'}`
                              }).then(() => {
                                setLoading(false);
                              });
                            }
                          }}
                          variant={centralized ? 'contained' : 'outlined'}
                        >
                          Centralized
                        </LoadingButton>
                      </Tooltip>
                    </Stack>

                    {/* Todo: commented out to implement temporary workaround, will need in future when reverting back */}
                    {/* <Stack direction="row" alignItems="center" justifyContent="center">
                      {' '}
                      <Typography>Relay</Typography>
                      <Switch
                        checked={mode}
                        onChange={() => {
                          setModalText('Are you sure you want to change the control mode ?');
                          setCommand('controlMode');
                          setOpen(true);
                        }}
                      />
                      <Typography>Tstat</Typography>
                    </Stack>
                    <Stack paddingLeft={3} direction="row" alignItems="center" justifyContent="center">
                      <Typography>Distributed</Typography>
                      <Switch
                        checked={centralized}
                        onChange={() => {
                          setModalText(`Are you sure you want to change to ${!centralized ? 'centralized' : 'distributed'} mode ?`);
                          setCommand('centralized');
                          setOpen(true);
                        }}
                      />
                      <Typography>Centralized</Typography>
                    </Stack> */}
                  </Stack>

                  <Stack spacing={2} paddingRight={3} direction="row">
                    <Tooltip
                      arrow
                      title={`Last relay assist sent ${formatDateTime(mergedData?.relayAssistLastSend ?? new Date(), 'datetime')} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`}
                    >
                      <LoadingButton
                        loading={relayAssistLoading}
                        loadingPosition={'center'}
                        onClick={() => {
                          setRelayAssistLoading(true);
                          const payload = {
                            hostName: device?.hostName,
                            unitNumber: device?.unitNumber,
                            devEUI: device?.deviceEUI,
                            applicationId: device?.applicationId
                          };

                          if (user) {
                            SendRelayAssist.mutateAsync({ user, payload, description: 'Re-enable relay assist' });
                          }
                          setTimeout(() => {
                            setRelayAssistLoading(false);
                          }, 5000);
                        }}
                        startIcon={<Refresh2 />}
                        color="primary"
                        variant="contained"
                      >
                        Re-enable Relay Assist
                      </LoadingButton>
                    </Tooltip>
                    <Tooltip arrow title="Refresh">
                      <LoadingButton
                        loading={loadingType === 'refresh' && loading}
                        loadingPosition={'center'}
                        onClick={() => {
                          setLoadingType('refresh');
                          setLoading(true);
                          SendCommand('queryCurrentStatus');
                          setTimeout(() => {
                            setLoading(false);
                          }, 5000);
                        }}
                        startIcon={<Refresh />}
                        color="primary"
                        variant="contained"
                      >
                        Refresh
                      </LoadingButton>
                    </Tooltip>
                    <Tooltip arrow title="Fallback">
                      <Button
                        color="info"
                        onClick={() => {
                          setModalText('Are you sure you want to send the fallback command?');
                          setCommand('switchToInternalSensor');
                          setOpen(true);
                        }}
                        startIcon={<RefreshCircle />}
                        variant="contained"
                        disabled={!device?.applicationId}
                      >
                        Fallback
                      </Button>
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
            {deviceOptionTab === 'unit-settings' && siteData?.dlc3GlobalSettings && (
              <CustomCan a={Subjects.DLC3_SETTINGS} I={Actions.update} isForbidden={true}>
                <Dlc3UnitSettings data={{ ...device, hostname: siteData?.hostName as string } as Dlc3UnitSettingsProps} />
              </CustomCan>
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
                                    label={mergedData?.data?.system_status ? capitalizeFirstLetter(mergedData?.data?.system_status) : '-'}
                                    color={mergedData?.data?.system_status === 'on' ? 'success' : 'error'}
                                  />
                                </Typography>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">EUI</Typography>}
                              secondary={<Typography variant="h5">{device?.deviceEUI ?? '-'}</Typography>}
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Tstat Mode</Typography>}
                              secondary={
                                <Typography variant="h5">{getTempControlMode(mergedData?.data?.temperature_ctl_mode ?? '-')}</Typography>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Tstat Output</Typography>}
                              secondary={
                                <Typography variant="h5">
                                  {mergedData?.data?.temperature_ctl_status
                                    ? capitalizeFirstLetter(mergedData?.data?.temperature_ctl_status)
                                    : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Last Updated</Typography>}
                              secondary={
                                <Typography variant="h5">
                                  {!_.isEmpty(mergedData?.data?.time) ? moment(mergedData?.data?.time).fromNow() : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Time at location</Typography>}
                              secondary={
                                <Stack>
                                  <Typography variant="h5" color="text.primary">
                                    {formattedTime}
                                  </Typography>
                                  <Typography color="text.secondary">{siteData?.serverTimezone}</Typography>
                                </Stack>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Local Time</Typography>}
                              secondary={<Typography variant="h5">{localTime}</Typography>}
                            />
                          </ListItem>
                        </List>
                      </Grid>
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
                              primary={<Typography color="text.secondary">Zone Temp</Typography>}
                              secondary={
                                <>
                                  <Typography variant="h1" color="text.primary">
                                    {mergedData?.realTemperature
                                      ? mergedData?.realTemperature.toFixed(1) + ' °F'
                                      : mergedData?.data?.temperature
                                        ? mergedData?.data?.temperature.toFixed(1) + ' °F'
                                        : '-'}
                                  </Typography>
                                  <Typography color="text.secondary">
                                    {centralized
                                      ? mergedData?.realTemperatureUpdatedAt
                                        ? moment(mergedData?.realTemperatureUpdatedAt).fromNow()
                                        : mergedData?.data?.time
                                          ? moment(mergedData?.data?.time).fromNow()
                                          : '-'
                                      : mergedData?.data?.time
                                        ? moment(mergedData?.data?.time).fromNow()
                                        : '-'}
                                  </Typography>
                                  {user?.organization?.masterOrganization && centralized && mergedData?.remoteSensorData?.temperature && (
                                    <>
                                      <Typography variant="h6" color="text.primary">
                                        RS {mergedData?.remoteSensorData?.temperature.toFixed(1)} °F
                                      </Typography>

                                      <Typography color="text.secondary">
                                        {mergedData?.remoteSensorData?.updatedAt
                                          ? moment(mergedData?.remoteSensorData?.updatedAt).fromNow()
                                          : ''}
                                      </Typography>
                                    </>
                                  )}
                                </>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Set Point</Typography>}
                              secondary={
                                <>
                                  <Typography variant="h1" color="text.primary">
                                    {mergedData?.data?.temperature_target ? Math.round(mergedData?.data?.temperature_target) + ' °F' : '-'}
                                  </Typography>
                                  <Typography color="text.secondary">
                                    {!mode
                                      ? mergedData?.configData?.time
                                        ? moment(mergedData?.configData?.time).fromNow()
                                        : '-'
                                      : mergedData?.data?.time
                                        ? moment(mergedData?.data?.time).fromNow()
                                        : '-'}
                                  </Typography>
                                </>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Supply Temp</Typography>}
                              secondary={
                                <>
                                  <Typography variant="h1" color="text.primary">
                                    {mergedData?.ductData?.temperature ? mergedData?.ductData?.temperature.toFixed(1) + ' °F' : '-'}
                                  </Typography>
                                  <Typography color="text.secondary">
                                    {mergedData?.ductData?.updatedAt ? moment(mergedData?.ductData?.updatedAt).fromNow() : '-'}
                                  </Typography>
                                </>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Zone Humidity</Typography>}
                              secondary={
                                <>
                                  <Typography variant="h1" color="text.primary">
                                    {mergedData?.centralizedEnabled
                                      ? mergedData?.remoteSensorData?.humidity
                                        ? mergedData?.remoteSensorData?.humidity.toFixed(1) + ' %'
                                        : '-'
                                      : !mergedData?.centralizedEnabled
                                        ? mergedData?.data?.humidity
                                          ? mergedData?.data.humidity.toFixed(1) + ' %'
                                          : '-'
                                        : '-'}
                                  </Typography>
                                  <Typography color="text.secondary">
                                    {centralized
                                      ? mergedData?.remoteSensorData?.updatedAt
                                        ? moment(mergedData?.remoteSensorData?.updatedAt).fromNow()
                                        : '-'
                                      : mergedData?.data?.time
                                        ? moment(mergedData?.data?.time).fromNow()
                                        : '-'}
                                  </Typography>
                                </>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Fan mode</Typography>}
                              secondary={
                                <Typography variant="h4">
                                  {mergedData?.data?.fan_mode ? capitalizeFirstLetter(mergedData?.data?.fan_mode) : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                          <ListItem>
                            <ListItemText
                              primary={<Typography color="text.secondary">Fan Status</Typography>}
                              secondary={
                                <Typography variant="h4">
                                  {mergedData?.data?.fan_status ? capitalizeFirstLetter(mergedData?.data?.fan_status) : '-'}
                                </Typography>
                              }
                            />
                          </ListItem>
                          <ListItem></ListItem>
                        </List>
                      </Grid>
                    </Stack>
                  </MainCard>
                </Grid>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', width: '100%' }} alignItems="center" justifyContent="center">
                  <Stack alignItems={'flex-start'} justifyContent="space-between" direction="row">
                    <Stack padding={2}>
                      <Tabs value={value} onChange={handleChange} variant="scrollable" scrollButtons="auto">
                        <Tab label="Device Mappings" icon={<Profile />} value="device-mapping" iconPosition="start" />
                        {mode && <Tab label="Settings" icon={<Profile />} value="settings" iconPosition="start" />}
                        {mode && <Tab label="OCC Controls" icon={<Profile />} value="occ-controls" iconPosition="start" />}
                      </Tabs>
                    </Stack>
                  </Stack>
                </Box>

                <Grid container spacing={1} padding={1}>
                  {value === 'settings' && (
                    <>
                      <Grid item xs={12} sm={4} md={4} lg={4}>
                        <TemperatureModeForm device={device} />
                      </Grid>
                      <Grid item xs={12} sm={4} md={4} lg={4}>
                        <FanModeForm device={device} />
                      </Grid>
                      <Grid item xs={12} sm={4} md={4} lg={4}>
                        <GeneralSettings device={device} />
                      </Grid>
                      <Grid item xs={12} sm={7} md={5.5} lg={4}>
                        <TargetTemperatureForm device={device} />
                      </Grid>
                    </>
                  )}
                  {value === 'device-mapping' && (
                    <MainCard
                      border={true}
                      content={false}
                      sx={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
                        <TableWrapper>
                          <DeviceMappings deviceEUI={device?.deviceEUI ?? ''} siteApplicationId={device?.applicationId ?? ''} />
                        </TableWrapper>
                      </Grid>
                    </MainCard>
                  )}
                  {value === 'occ-controls' && (
                    <MainCard
                      border={true}
                      content={false}
                      sx={{
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                      }}
                    >
                      <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
                        <TableWrapper>
                          <OccControl deviceEUI={device?.deviceEUI ?? ''} siteApplicationId={device?.applicationId ?? ''} />
                        </TableWrapper>
                      </Grid>
                    </MainCard>
                  )}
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

export default DeviceControls;
