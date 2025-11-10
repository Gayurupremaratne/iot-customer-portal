'use client';

import { MainCard } from '@components/MainCard';
import ReactTable from '@components/ReactTable';
import ScrollX from '@components/ScrollX';
import { Chip, CircularProgress, IconButton, Modal, TableContainer, Tooltip, styled, useMediaQuery, useTheme, Button } from '@mui/material';
import { Box, Grid, List, ListItem, ListItemText, Stack, Tab, Tabs, Typography } from '@mui/material';
import { Refresh, Sun, Wind } from 'iconsax-react';
import { useParams, useRouter } from 'next/navigation';
import React, { MouseEvent, SyntheticEvent, useEffect, useMemo, useState, useRef } from 'react';
import {
  Column,
  useTable,
  useGlobalFilter,
  useFilters,
  useSortBy,
  useExpanded,
  usePagination,
  useRowSelect,
  Row,
  SortingRule
} from 'react-table';
import moment from 'moment';
import 'moment-timezone';
import { renderFilterTypes } from 'utils/react-table';
import { StyledGridOverlay } from '@components/third-party';
import { useAuthStore } from 'store/auth';
import HeatIcon from '@public/assets/icons/heat';
import FanIcon from '@public/assets/icons/fan';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useGetUnitInfo, useGetUnits } from 'hooks/dlc/dlc';
import { Unit, PROTOCOL_TYPE } from 'types/unit';
import { ThemeMode } from 'types/config';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import SnoozeIcon from '@public/assets/icons/snooze';
import TemperatureControl from './TemperatureControl';
import { useCommonStore } from 'store/common';
import { LockOpen, LockOutlined, ModeStandby } from '@mui/icons-material';
import LorawanDevices from './WirelessDevices';
import { useManualOverride } from 'hooks/lorawan/lorawan';
import { DLC_TYPE } from 'types/common';
import OverrideForm from 'sections/site/overide-temperature-form/overide-temperature-form';
import _ from 'lodash';
import { Socket } from 'socket.io-client';
import { WS_LORAWAN, WS_LORAWAN_EVENT, WS_PORTAL, WS_PORTAL_EVENT } from 'types/web-sockets';
import { InitializeSocketWithHandlers } from 'utils/webSocketInitializer';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { useGetIncidentByUnit } from 'hooks/incident/incident';
import { useTableFilters } from 'hooks/useTableFilters';
import { formatTimeWithTimezone } from 'utils/formatter';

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

interface Props {
  columns: Column[];
  data: Unit[];
  rows: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  setSearchToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  currentTime?: string;
  serverTimezone?: string;
}

function TableComponent({ columns, data, isDataLoading, currentTime, serverTimezone }: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [sortBy, setSortBy] = useState<SortingRule<{}>>({ id: 'unit', desc: false });
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    visibleColumns,
    page,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: 1000,
        sortBy: [sortBy],
        hiddenColumns: ['id']
      }
    },
    useGlobalFilter,
    useFilters,
    useSortBy,
    useExpanded,
    usePagination,
    useRowSelect
  );

  useEffect(() => {
    if (matchDownSM) {
      setHiddenColumns(['id']);
    } else {
      setHiddenColumns(['id']);
    }
    // eslint-disable-next-line
  }, [matchDownSM]);

  const getCurrentPower = (currentPower: string, allowedPower: string) => {
    const current = parseFloat(currentPower);
    const allowed = parseFloat(allowedPower);

    const getColor = () => {
      if (current <= allowed) {
        return 'green';
      }
      if (current > allowed && current <= allowed * 1.05) {
        return '#FFBF00';
      }
      if (current > allowed * 1.05) {
        return '#F04134';
      }
      return 'green';
    };

    return (
      <Typography variant="h3" color={getColor()}>
        {data[data.length - 1]?.currentPower ? `${Number(currentPower).toFixed(2)} KW` : '-'}
      </Typography>
    );
  };

  return (
    <>
      <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 1, pb: 0 }}
        >
          <Grid container columnSpacing={4} justifyContent="flex-start">
            <Grid item>
              <Stack direction="column" alignItems="center" spacing={1}>
                <Typography variant="body1" color="text.secondary">
                  Stand By
                </Typography>
                <ModeStandby color="action" />
              </Stack>
            </Grid>

            <Grid item>
              <Stack direction="column" alignItems="center" spacing={1}>
                <Typography variant="body1" color="text.secondary">
                  Fan
                </Typography>
                <FanIcon color="success" />
              </Stack>
            </Grid>

            <Grid item>
              <Stack direction="column" alignItems="center" spacing={1}>
                <Typography variant="body1" color="text.secondary">
                  Heat
                </Typography>
                <HeatIcon color="error" />
              </Stack>
            </Grid>

            <Grid item>
              <Stack direction="column" alignItems="center" spacing={1}>
                <Typography variant="body1" color="text.secondary">
                  Cool
                </Typography>
                <Sun variant="Bold" color={theme.palette.primary.main} />
              </Stack>
            </Grid>
          </Grid>
          <Grid>
            {/* Site Time Display */}
            {serverTimezone && currentTime && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  p: 2,
                  borderRadius: 1,
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)',
                  border: `1px solid ${theme.palette.divider}`,
                  minWidth: '450px',
                  whiteSpace: 'nowrap'
                }}
              >
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  Time at location:
                </Typography>
                <Typography variant="h6" color="primary.main" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {currentTime}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  ({serverTimezone})
                </Typography>
              </Box>
            )}
          </Grid>
          <Grid
            container
            sx={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: matchDownSM || matchDownXS ? 'center' : 'flex-end'
            }}
          >
            <Grid>
              <Stack spacing={0.25} paddingRight={4}>
                <Typography variant="body1" color="text.secondary">
                  Current power
                </Typography>
                {getCurrentPower(data[data.length - 1]?.currentPower, data[data.length - 1]?.allowedPower)}
              </Stack>
            </Grid>
            <Grid item>
              <Stack spacing={0.25}>
                <Typography variant="body1" color="text.secondary">
                  Allowed power
                </Typography>
                <Typography variant="h3">
                  {data[data.length - 1]?.allowedPower ? Number(data[data.length - 1]?.allowedPower).toFixed(2) : '-'} KW
                </Typography>
              </Stack>
            </Grid>
          </Grid>
        </Stack>
        <ScrollX
          sx={{
            mt: 2,
            height: {
              xs: 'calc(100vh - 210px)',
              sm: 'calc(100vh - 400px)',
              md: 'calc(100vh - 300px)',
              lg: 'calc(100vh - 200px)',
              xl: 'calc(100vh - 380px)'
            }
          }}
        >
          <ReactTable
            headerGroups={headerGroups}
            isDataLoading={isDataLoading}
            data={data}
            page={page}
            visibleColumns={visibleColumns}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={(e) => {
              if (e.startsWith('-')) {
                setSortBy({ id: e.split('-')[1], desc: true });
              } else {
                setSortBy({ id: e, desc: false });
              }
            }}
            prepareRow={prepareRow}
            frontendSort={true}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const getStatusColor = (status: string, mode: string, theme: any) => {
  const isLightMode = theme.palette.mode === ThemeMode.LIGHT;

  const getFanChip = () => (
    <Chip icon={<FanIcon color="success" />} size="medium" sx={{ width: '100px', paddingLeft: '25px' }} color="info" variant="combined" />
  );

  const getCoolChip = () => {
    let icon;
    switch (status.toUpperCase()) {
      case 'COOL1/FAN':
      case 'COOL1':
      case 'STAGE-1 COOL':
        icon = (
          <>
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <FanIcon />
          </>
        );
        break;
      case 'COOL2/FAN':
      case 'COOL2':
      case 'STAGE-2 COOL':
        icon = (
          <>
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <FanIcon />
          </>
        );
        break;
      case 'COOL3/FAN':
      case 'COOL3':
      case 'STAGE-3 COOL':
        icon = (
          <>
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <FanIcon />
          </>
        );
        break;
      case 'COOL4/FAN':
      case 'COOL4':
      case 'STAGE-4 COOL':
        icon = (
          <>
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <FanIcon />
          </>
        );
        break;
      case 'COOL/STANDBY':
        icon = (
          <>
            <Sun variant="Bold" color={theme.palette.primary.main} />
            <ModeStandby />
          </>
        );
        break;
      default:
        icon = <Sun variant="Bold" color={theme.palette.primary.main} />;
    }
    return <Chip icon={icon} size="medium" sx={{ width: '100px', paddingLeft: '25px' }} color="primary" variant="combined" />;
  };

  const getHeatChip = () => {
    let icon;
    switch (status.toUpperCase()) {
      case 'HEAT1/FAN':
      case 'HEAT1':
      case 'STAGE-1 HEAT':
        icon = (
          <>
            <HeatIcon />
            <FanIcon />
          </>
        );
        break;
      case 'HEAT2/FAN':
      case 'HEAT2':
      case 'STAGE-2 HEAT':
        icon = (
          <>
            <HeatIcon />
            <HeatIcon />
            <FanIcon />
          </>
        );
        break;
      case 'HEAT3/FAN':
      case 'HEAT3':
      case 'STAGE-3 HEAT':
        icon = (
          <>
            <HeatIcon />
            <HeatIcon />
            <HeatIcon />
            <FanIcon />
          </>
        );
        break;
      case 'HEAT4/FAN':
      case 'HEAT4':
      case 'STAGE-4 HEAT':
        icon = (
          <>
            <HeatIcon />
            <HeatIcon />
            <HeatIcon />
            <HeatIcon />
            <FanIcon />
          </>
        );
        break;
      case 'HEAT/STANDBY':
        icon = (
          <>
            <HeatIcon />
            <ModeStandby />
          </>
        );
        break;
      default:
        icon = <HeatIcon />;
    }
    return <Chip icon={icon} size="medium" sx={{ width: '100px', paddingLeft: '25px' }} variant="combined" color="error" />;
  };

  const get5_25Chip = () => {
    const bgColor = mode?.includes('auto') || mode.includes('cool') ? '#ADB9B7' : '#8996A4';
    return (
      <Chip
        label={
          <Typography variant="subtitle1" color={'#FFFFFF'}>
            {status}
          </Typography>
        }
        size="medium"
        sx={{ width: '100px', bgcolor: bgColor }}
        variant="combined"
      />
    );
  };

  switch (true) {
    case status?.includes('OFFLINE'):
      return <Typography variant="subtitle1">{status}</Typography>;

    case status?.toUpperCase() === 'FAN' || status?.toUpperCase() === 'FAN_ON' || status?.toUpperCase() === 'FAN ON':
      return getFanChip();

    case status?.toUpperCase().includes('COOL') || status?.toUpperCase().includes('STAGE-'):
      return getCoolChip();

    case status?.toUpperCase().includes('HEAT'):
      return getHeatChip();

    case status?.toUpperCase().includes('STANDBY/FAN'):
    case status?.toUpperCase().includes('STANDBY'):
      return (
        <Chip
          icon={<ModeStandby />}
          color="success"
          size="medium"
          sx={{
            width: '100px',
            justifyContent: 'center',
            '.MuiChip-icon': {
              marginLeft: 3,
              marginRight: 0
            }
          }}
          variant="combined"
        />
      );

    case status?.toUpperCase().includes('PURGE'):
      return (
        <Chip
          icon={<Wind variant="Bold" color="#FFFFFF" />}
          label={
            <Typography variant="subtitle1" color={'#FFFFFF'}>
              {status}
            </Typography>
          }
          size="medium"
          sx={{ width: '100px', bgcolor: '#77C3EC' }}
          variant="combined"
        />
      );

    case status?.toUpperCase().includes('5_25'):
      return get5_25Chip();

    case status?.toUpperCase().includes('OFF'):
      return (
        <Chip
          label={
            <Typography variant="subtitle1" color={isLightMode ? 'black' : '#FFFFFF'}>
              {status}
            </Typography>
          }
          size="medium"
          sx={{ width: '100px' }}
          color="secondary"
          variant="combined"
        />
      );

    default:
      return (
        <Chip
          label={<Typography variant="subtitle1">{status ?? 'N/A'}</Typography>}
          size="medium"
          sx={{ width: '100px' }}
          variant="outlined"
        />
      );
  }
};

const DlcDashboardView = () => {
  const params = useParams();
  const router = useRouter();
  const theme = useTheme();
  const { id } = params;
  const [modal, setModal] = useState<boolean>(false);
  const { data: siteData, isRefetching: isSiteDataLoading, isStale: isSiteStale } = useGetSiteByHostName(id as string, false);
  const { data: unitData, isLoading: isUnitDataLoading, isFetching: isUnitDataFetching } = useGetUnits(id as string);

  const [value, setValue] = useState<string>('overview');
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchUpLG = useMediaQuery(theme.breakpoints.up('lg'));
  const mode = theme.palette.mode;
  const { user } = useAuthStore.getState();
  const { setIsDlc2 } = useCommonStore();
  const [deviceId, setDeviceId] = useState<string>('');
  const [unitNumber, setUnitNumber] = useState<number>(0);

  const PORTAL_API_KEY = process.env.PORTAL_API_KEY || '';
  const PORTAL_WS_URL = process.env.PORTAL_WS_URL || '';
  const LORAWAN_WS_URL = process.env.LORAWAN_WS_URL || '';

  const [portalErrorMessage, setPortalErrorMessage] = useState<string | null>(null);
  const [isPortalSocketConnected, setIsPortalSocketConnected] = useState<boolean>(false);
  const [portalSocket, setPortalSocket] = useState<Socket | null>(null);
  const [loraErrorMessage, setLoraErrorMessage] = useState<string | null>(null);
  const [isLoraSocketConnected, setIsLoraSocketConnected] = useState<boolean>(false);
  const [loraSocket, setLoraSocket] = useState<Socket | null>(null);

  const [wsUnitData, setWsUnitData] = useState<Unit[]>([]);
  const [wsLoraData, setWsLoraData] = useState<any[]>([]);
  const [restructedUnitData, setRestructedUnitData] = useState<Unit[]>([]);
  const previousManualOverrideRef = useRef<any | null>(null);
  const [unitDeviceIds, setUnitDeviceIds] = useState<{ deviceId: string; unit: number }[]>([]);
  const { updateFilters } = useTableFilters('unit-activity-report');
  const [unitInfoEnabled, setUnitInfoEnabled] = useState<boolean>(true);
  const [refreshEnabled, setRefreshEnabled] = useState<boolean>(false);

  useEffect(() => {
    setIsDlc2(siteData?.isDlc2 as boolean);
  }, [setIsDlc2, id, siteData]);

  // Auto-disable unitInfoEnabled after 5 minutes
  useEffect(() => {
    const timer = setTimeout(
      () => {
        setUnitInfoEnabled(false);
        setRefreshEnabled(true);
      },
      5 * 60 * 1000
    ); // 5 minutes

    return () => clearTimeout(timer);
  }, []);

  // Format current time based on site timezone
  const formattedTime = formatTimeWithTimezone(siteData?.serverTimezone);

  useGetUnitInfo(id as string, siteData?.isDlc2 as boolean, unitInfoEnabled);

  const { data: incidentsData, isFetching: isIncidentsDataFetching } = useGetIncidentByUnit({ hostName: id as string });

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const { mutate: manualOverride } = useManualOverride(logActivityChange);

  useEffect(() => {
    if (unitData) {
      // Add incidents to each unit before setting to restructedUnitData
      const unitDataWithIncidents = unitData.map((unit: Unit) => {
        const unitNumber = String(unit.unit);
        const incidentsObj = incidentsData?.[unitNumber];

        let firstIncident = null;
        if (incidentsObj && typeof incidentsObj === 'object') {
          // Filter out "unknown" if you don't want it
          const keys = Object.keys(incidentsObj).filter((k) => k !== 'unknown');
          if (keys.length > 0) {
            firstIncident = incidentsObj[keys[0]];
          }
        }

        return {
          ...unit,
          incident: firstIncident
        };
      });

      setRestructedUnitData(() => unitDataWithIncidents);
      const deviceIds = unitDataWithIncidents.flatMap((unit: Unit) => {
        if (unit.unit && unit.deviceId) {
          return [{ deviceId: unit.deviceId, unit: unit.unit }];
        }
        return [];
      });

      if (deviceIds.length) {
        setUnitDeviceIds(deviceIds);
      }

      unitData.map((unit: Unit) => {
        unit.greater5Snoozed = false;
        unit.tstatOfflineSnoozed = false;
        unit.alertMasterTstatModbusComIssue = false;
        unit.alertSlaveTstatModbusComIssue = false;
      });
    }
  }, [unitData, isUnitDataLoading, incidentsData]);

  useEffect(() => {
    // Exit socket connection attempt
    const cleanups: (() => void)[] = [];

    if (!id || !user?.id || !unitData || unitData.length === 0) {
      return () => {
        cleanups.forEach((fn) => fn());
      };
    }

    // Portal socket connection
    if (PORTAL_API_KEY && PORTAL_WS_URL) {
      const { socket, cleanup } = InitializeSocketWithHandlers({
        siteId: id as string,
        userId: user.id,
        apiKey: PORTAL_API_KEY,
        wsUrl: PORTAL_WS_URL,
        event: WS_PORTAL_EVENT,
        onStatusChange: (status: string, errorMsg: string) => {
          setIsPortalSocketConnected(status === 'connected');
          if (errorMsg) {
            setPortalErrorMessage(errorMsg);
            console.error(portalErrorMessage);
          } else if (status === 'connected') {
            setPortalErrorMessage(null);
          }
        }
      });

      setPortalSocket(socket);

      cleanups.push(cleanup);
    }

    // Lora socket connection
    if (LORAWAN_WS_URL) {
      const { socket, cleanup } = InitializeSocketWithHandlers({
        userId: user.id,
        wsUrl: LORAWAN_WS_URL,
        event: WS_LORAWAN_EVENT,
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
  }, [id, user?.id, PORTAL_API_KEY, PORTAL_WS_URL, LORAWAN_WS_URL, unitData]);

  useEffect(() => {
    if (portalSocket && isPortalSocketConnected && id) {
      const debounceDelay = 500;
      const debounceTimer = setTimeout(() => {
        portalSocket.emit(WS_PORTAL);
      }, debounceDelay);

      const handleUnitData = (data: any) => {
        setWsUnitData(data);
      };

      portalSocket.on(WS_PORTAL_EVENT, handleUnitData);

      return () => {
        clearTimeout(debounceTimer);
        portalSocket.off(WS_PORTAL_EVENT, handleUnitData);
      };
    }
  }, [portalSocket, isPortalSocketConnected, id]);

  useEffect(() => {
    if (loraSocket && isLoraSocketConnected && id) {
      const debounceDelay = 500;
      const debounceTimer = setTimeout(() => {
        loraSocket.emit(WS_LORAWAN, { hostname: id as string });
      }, debounceDelay);

      const handleLoraData = (data: any) => {
        setWsLoraData(data);
      };

      loraSocket.on(WS_LORAWAN_EVENT, handleLoraData);

      return () => {
        clearTimeout(debounceTimer);
        loraSocket.off(WS_LORAWAN_EVENT, handleLoraData);
      };
    }
  }, [loraSocket, isLoraSocketConnected, id]);

  useEffect(() => {
    const combineData = async () => {
      const structuredLoraData: Unit[] =
        wsLoraData?.length > 0
          ? await Promise.all(
              wsLoraData.map(async (device) => {
                const unitNumber = String(device?.unit);
                const incidentsObj = incidentsData?.[unitNumber];

                let firstIncident = null;
                if (incidentsObj && typeof incidentsObj === 'object') {
                  // Filter out "unknown" if you don't want it
                  const keys = Object.keys(incidentsObj).filter((k) => k !== 'unknown');
                  if (keys.length > 0) {
                    firstIncident = incidentsObj[keys[0]];
                  }
                }

                return {
                  unit: device?.unit,
                  description: device?.description,
                  protocolType: PROTOCOL_TYPE.LORAWAN,
                  tstatEUI: device?.tstatEUI,
                  setTemp: device?.setTemp,
                  currentTemp: device?.currentTemp,
                  status: device?.status,
                  supply: device?.supply,
                  mode: device?.mode,
                  humidity: device?.humidity,
                  managed: device?.managed,
                  currentPower: device?.currentPower,
                  allowedPower: device?.allowedPower,
                  timeStamp: device?.timeStamp,
                  createdAt: device?.createdAt,
                  siteUnitsHistoryUpdatedAt: device?.siteUnitsHistoryUpdatedAt,
                  occManualOverride: device?.occManualOverride,
                  tstatMode: device?.tstatMode,
                  tstatUpdatedTime: device?.tstatUpdatedTime,
                  remoteSensorLastUpdatedTime: device?.remoteSensorLastUpdatedTime,
                  ductSensorLastUpdatedTime: device?.ductSensorLastUpdatedTime,
                  overrideExpire: device?.overrideExpire,
                  message: device?.message,
                  deviceId: unitDeviceIds.find((id) => id.unit === device.unit)?.deviceId,
                  incident: firstIncident
                } as unknown as Unit;
              })
            )
          : (unitData?.filter((unit) => unit.protocolType === PROTOCOL_TYPE.LORAWAN) as Unit[]);

      const structuredUnitData =
        wsUnitData.length > 0
          ? wsUnitData.map((unit: Unit) => {
              const unitNumber = String(unit.unit);
              const incidentsObj = incidentsData?.[unitNumber];

              let firstIncident = null;
              if (incidentsObj && typeof incidentsObj === 'object') {
                // Filter out "unknown" if you don't want it
                const keys = Object.keys(incidentsObj).filter((k) => k !== 'unknown');
                if (keys.length > 0) {
                  firstIncident = incidentsObj[keys[0]];
                }
              }

              return {
                ...unit,
                incident: firstIncident
              };
            })
          : (unitData?.filter((unit) => unit.protocolType === PROTOCOL_TYPE.MODBUS) as Unit[]);

      setRestructedUnitData([...structuredUnitData, ...structuredLoraData]);
    };

    if (wsUnitData?.length > 0 || wsLoraData?.length > 0) {
      combineData();
    }
  }, [wsUnitData, wsLoraData]);

  const getCurrentTemperature = (setTemp: number, currentTemp: number) => {
    const diff = Math.abs(currentTemp - setTemp);

    return (
      <>
        {diff >= 5 ? (
          <Chip
            label={
              <Typography variant="subtitle1" color={theme.palette.error.main}>
                {currentTemp}
              </Typography>
            }
            size="medium"
            sx={{ width: '100px' }}
            color={'error'}
            variant="combined"
          />
        ) : diff >= 2 ? (
          <Chip
            label={
              <Typography variant="subtitle1" color={theme.palette.warning.main}>
                {currentTemp}
              </Typography>
            }
            size="medium"
            sx={{ width: '100px' }}
            color={'warning'}
            variant="combined"
          />
        ) : (
          <Typography variant="subtitle1">{currentTemp}</Typography>
        )}
      </>
    );
  };

  const getHumidityColor = (humidity: number) => {
    return (
      <>
        {humidity >= 65 ? (
          <Chip
            label={
              <Typography variant="subtitle1" color={theme.palette.error.main}>
                {humidity}
              </Typography>
            }
            size="medium"
            sx={{ width: '100px' }}
            color={'error'}
            variant="combined"
          />
        ) : humidity >= 60 ? (
          <Chip
            label={
              <Typography variant="subtitle1" color={theme.palette.warning.main}>
                {humidity}
              </Typography>
            }
            size="medium"
            sx={{ width: '100px' }}
            color={'warning'}
            variant="combined"
          />
        ) : (
          <Typography variant="subtitle1">{humidity}</Typography>
        )}
      </>
    );
  };

  const handleOnDiscriptionClick = (row: any) => {
    const { deviceId, protocolType } = row;

    if (row && protocolType === PROTOCOL_TYPE.LORAWAN) {
      router.push(`device/${deviceId}`);
    }
  };

  const handleOnStatusClick = (row: any) => {
    const { unit } = row;

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    updateFilters({
      unit: unit,
      startDate: sevenDaysAgo,
      endDate: now,
      fromOverview: true,
      filterPeriod: '1W'
    });
    router.push(`/${id}/unit-activity-report`);
  };

  const columns = React.useMemo(
    () => [
      {
        Header: '',
        accessor: 'deviceId',
        className: 'cell-center',
        Cell: () => {}
      },
      {
        Header: 'Messages',
        accessor: 'message',
        className: 'cell-center',
        Cell: ({ row }: { row: Row<Unit> }) => {
          const messages = row.original?.message;
          const isValidArray = Array.isArray(messages) && messages.length > 0 && messages.some((item) => item.trim() !== '');
          return isValidArray ? (
            <Tooltip
              arrow
              title={
                <Stack>
                  {messages.map((msg, idx) => (
                    <Typography key={idx} variant="body2">
                      {msg}
                    </Typography>
                  ))}
                </Stack>
              }
            >
              <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
                {messages.length} message{messages.length > 1 ? 's' : ''}
              </Typography>
            </Tooltip>
          ) : (
            '-'
          );
        }
      },
      {
        Header: 'Description',
        accessor: 'description',
        className: 'cell-center',
        Cell: ({ row }: { row: Row<Unit> }) => {
          const { values, original } = row;

          return (
            <Tooltip
              arrow
              title={
                siteData?.dlcType == DLC_TYPE.DLC3 &&
                `TSTAT was last updated ${original?.tstatUpdatedTime ? moment(original.tstatUpdatedTime).fromNow() : '-'}, Remote sensor was last updated ${original?.remoteSensorLastUpdatedTime ? moment(original.remoteSensorLastUpdatedTime).fromNow() : '-'} and Duct Sensor was last updated ${original?.ductSensorLastUpdatedTime ? moment(original.ductSensorLastUpdatedTime).fromNow() : '-'}`
              }
            >
              <Stack alignItems="left" direction="row" spacing={0} onClick={() => handleOnDiscriptionClick(row.original)}>
                {values.description && values.description !== 'N/A' ? (
                  <Typography variant="subtitle1">{values.description}</Typography>
                ) : (
                  '-'
                )}
              </Stack>
            </Tooltip>
          );
        }
      },
      {
        title: 'Unit',
        Header: 'Unit',
        accessor: 'unit',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Unit;

          return (
            <Stack>
              <Typography variant="subtitle1">{values.unit}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Status',
        accessor: 'status',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Tooltip arrow title={'Check Unit Activity'}>
              <Stack onClick={() => handleOnStatusClick(row.original)}>{getStatusColor(values.status, values.mode, theme)}</Stack>
            </Tooltip>
          );
        }
      },
      {
        Header: 'Zone Temp',
        accessor: 'currentTemp',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.currentTemp && values.currentTemp !== 'N/A'
                ? getCurrentTemperature(Number(values.setTemp), Number(values.currentTemp))
                : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Set Point',
        accessor: 'setTemp',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.setTemp && values.setTemp !== 'N/A' ? (
                <Typography
                  variant="subtitle1"
                  onClick={() => {
                    setDeviceId(values.deviceId);
                    setUnitNumber(values.unit);

                    setModal(!modal);
                    //if (siteData?.dlcType === DLC_TYPE.DLC3 && (row.original as Unit).protocolType === PROTOCOL_TYPE.LORAWAN) {
                    setModal(!modal);
                    // }
                  }}
                >
                  {siteData?.dlcType === DLC_TYPE.DLC3 && (row.original as Unit).protocolType === PROTOCOL_TYPE.LORAWAN ? (
                    <u>{values.setTemp}</u>
                  ) : (
                    values.setTemp
                  )}
                </Typography>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Supply',
        accessor: 'supply',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.supply && values.supply !== 'N/A' && values.supply !== 'n/a' ? (
                <Typography variant="subtitle1">{values.supply}</Typography>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Humidity',
        accessor: 'humidity',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.humidity && values.humidity !== 'N/A' ? getHumidityColor(Number(values.humidity)) : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Work Order',
        accessor: 'incident',
        disableSortBy: true,
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          const handleIncidentClick = (e: MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            if (values.incident) {
              router.push(`/${id}/incident/${values.incident}`);
            } else {
              router.push(`/${id}/incident/`);
            }
          };

          return (
            <Button
              variant="outlined"
              size="small"
              color={values.incident ? 'error' : 'secondary'}
              sx={{ minWidth: '80px' }}
              onClick={handleIncidentClick}
            >
              {values.incident ? 'View Incident' : 'Create Incident'}
            </Button>
          );
        }
      },
      {
        Header: 'Mode',
        accessor: 'mode',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.mode && values.mode !== 'N/A' ? <Typography variant="subtitle1">{values.mode}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Managed',
        accessor: 'managed',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.managed && values.managed !== 'N/A' ? <Typography variant="subtitle1">Yes</Typography> : 'No'}
            </Stack>
          );
        }
      },
      {
        Header: 'Operations Mode',
        accessor: 'tstatMode',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.tstatMode ? <Typography variant="subtitle1">Tstat</Typography> : <Typography variant="subtitle1">Relay</Typography>}
            </Stack>
          );
        }
      },
      {
        Header: 'Expire',
        accessor: 'overrideExpire',
        className: 'cell-center',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.overrideExpire && values.overrideExpire !== 'N/A' ? (
                <Typography variant="subtitle1">{values.overrideExpire}</Typography>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Lock',
        accessor: 'occManualOverride',
        className: 'cell-center',
        Cell: ({ row }: { row: Row<Unit> }) => {
          const { occManualOverride, protocolType, tstatEUI } = row.original;
          const [isLoading, setIsLoading] = useState(false);

          if (protocolType !== 'LORAWAN') {
            return (
              <Stack direction="row" alignItems="center" justifyContent="center" sx={{ width: '100px' }}>
                <LockOutlined color="success" />
              </Stack>
            );
          }

          const handleClick = async (e: MouseEvent<HTMLButtonElement>) => {
            e.preventDefault();
            e.stopPropagation();

            const newOverrideState = !occManualOverride;

            const payload = {
              deviceEuis: [tstatEUI],
              isOverrideEnabled: newOverrideState,
              hostName: id,
              unitNumber: ''
            };

            const previous = previousManualOverrideRef.current;
            previousManualOverrideRef.current = payload;

            if (!user) {
              console.error('User not authenticated');
              return;
            }

            setIsLoading(true);
            try {
              await manualOverride({
                user,
                payload,
                previous
              });
            } catch (error) {
              console.error('Manual override failed:', error);
            } finally {
              setIsLoading(false);
            }
          };

          return (
            <Stack direction="row" alignItems="center" justifyContent="center" sx={{ width: '100px' }}>
              {isLoading ? (
                <CircularProgress size={20} />
              ) : (
                <IconButton onClick={handleClick} aria-label={occManualOverride ? 'Lock override enabled' : 'Lock override disabled'}>
                  {occManualOverride ? <LockOutlined color="success" fontSize="large" /> : <LockOpen color="secondary" fontSize="large" />}
                </IconButton>
              )}
            </Stack>
          );
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, unitData]
  );

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const addressParts = [siteData?.address1, siteData?.address2, siteData?.city];
  const stateCode = siteData?.state?.split(' - ').pop();
  const locationLine = [...addressParts, stateCode].filter(Boolean).join(',');

  if ((isSiteDataLoading || isUnitDataLoading) && !isSiteStale) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <CustomCan a={Subjects.SITE} I={Actions.read} isForbidden={true}>
      <Grid container rowSpacing={4.5} columnSpacing={5}>
        <Grid item width={'100%'} sx={{ p: 1 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ padding: '10px' }}>
            <Stack width="100%" direction="column" spacing={0.5} sx={{ overflow: 'hidden' }}>
              <Stack alignItems="center" direction="row" spacing={1} sx={{ minWidth: 0, justifyContent: 'space-between' }}>
                <Stack direction="row" spacing={1}>
                  {!_.isEmpty(siteData?.nickName) ? (
                    <Typography variant="h4">{siteData?.nickName || ''}</Typography>
                  ) : (
                    <Typography variant="h4" sx={{ width: '100%', textAlign: 'left' }}>
                      -
                    </Typography>
                  )}
                  <>
                    {/* {!isSiteDataLoading && (
                      <CountdownCircleTimer isPlaying duration={10} size={30} strokeWidth={3} colors={'#2AA1AF'}>
                        {({ remainingTime }) => remainingTime}
                      </CountdownCircleTimer>
                    )} */}
                    <CustomCan a={Subjects.ALERT} I={Actions.read} isForbidden={false}>
                      <Tooltip
                        componentsProps={{
                          tooltip: {
                            sx: {
                              backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                              opacity: 0.9
                            }
                          }
                        }}
                        title="Snooze DLC Alerts"
                      >
                        <IconButton
                          color="primary"
                          sx={{ backgroundColor: 'primary' }}
                          onClick={(e: MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            setModal(!modal);
                          }}
                        >
                          <SnoozeIcon height={'400px'} width={'400px'} color={mode === ThemeMode.DARK ? '#FFFFFF' : '#000000'} />
                        </IconButton>
                      </Tooltip>
                    </CustomCan>
                  </>
                </Stack>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={!refreshEnabled}
                  startIcon={<Refresh size="18" />}
                  onClick={() => {
                    setUnitInfoEnabled(true);
                    // Reset the 5-minute timer
                    setTimeout(
                      () => {
                        setUnitInfoEnabled(false);
                      },
                      5 * 60 * 1000
                    );
                  }}
                >
                  Refresh
                </Button>
              </Stack>

              {!_.isEmpty(siteData?.hostName) && (
                <Typography
                  variant="body1"
                  color="primary.main"
                  sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {siteData?.hostName}
                </Typography>
              )}
              {!_.isEmpty(locationLine) ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {locationLine}
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  -
                </Typography>
              )}
            </Stack>
          </Stack>
          {value == 'overview' && (
            <Grid direction={matchDownSM || matchUpLG ? 'column' : 'row'}>
              {user?.organization?.masterOrganization && (
                <Grid xs={12}>
                  <List
                    sx={{
                      display: 'flex',
                      flexDirection: matchDownSM ? 'column' : 'row',
                      width: '100%',
                      alignItems: 'flex-start'
                    }}
                  >
                    {siteData?.dlcType !== DLC_TYPE.DLC3 && (
                      <>
                        {' '}
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">OS</Typography>}
                            secondary={
                              <Typography variant="subtitle1">{`${siteData?.systemInfo?.os ?? '-'} - ${siteData?.systemInfo?.osVersion ?? '-'}`}</Typography>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">Software Versions</Typography>}
                            secondary={
                              <Stack alignItems="flex-start">
                                <Typography color={theme.palette.mode === ThemeMode.DARK ? '#c5dfde' : '#000000'} variant="subtitle1">
                                  {siteData?.versionInformationData?.versions.laravel
                                    ? `Laravel - ${siteData?.versionInformationData?.versions.laravel}`
                                    : '-'}
                                </Typography>
                                <Typography color={theme.palette.mode === ThemeMode.DARK ? '#c5dfde' : '#000000'} variant="subtitle1">
                                  {siteData?.versionInformationData?.versions.node
                                    ? `Node - ${siteData?.versionInformationData?.versions.node}`
                                    : '-'}
                                </Typography>
                                <Typography color={theme.palette.mode === ThemeMode.DARK ? '#c5dfde' : '#000000'} variant="subtitle1">
                                  {siteData?.versionInformationData?.versions.vue
                                    ? `Vue - ${siteData?.versionInformationData?.versions.vue}`
                                    : '-'}
                                </Typography>
                              </Stack>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">CPU</Typography>}
                            secondary={
                              <Typography variant="subtitle1">{siteData?.systemInfo?.cpu ? siteData?.systemInfo?.cpu : '-'}</Typography>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">RAM</Typography>}
                            secondary={
                              <Typography variant="subtitle1">
                                {siteData?.systemInfo?.totalRAM ? siteData?.systemInfo?.totalRAM : '-'}
                              </Typography>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">Hard Disk</Typography>}
                            secondary={
                              <Typography variant="subtitle1">
                                {siteData?.systemInfo?.diskSize ? siteData?.systemInfo?.diskSize : '-'}
                              </Typography>
                            }
                          />
                        </ListItem>
                        <ListItem>
                          <ListItemText
                            primary={<Typography color="text.secondary">Mac Address</Typography>}
                            secondary={<Typography variant="subtitle1">{siteData?.macAddress ? siteData?.macAddress : '-'}</Typography>}
                          />
                        </ListItem>
                      </>
                    )}
                    {/* {user?.organization?.masterOrganization ? (
                <ListItem>
                  <ListItemText
                    primary={<Typography color="text.secondary">Free Memory</Typography>}
                    secondary={<Typography variant="subtitle1">70%</Typography>}
                  />
                </ListItem>
              ) : null} */}
                  </List>
                </Grid>
              )}
              <Grid xs={12}>
                <List
                  sx={{
                    display: 'flex',
                    flexDirection: matchDownSM ? 'column' : 'row',
                    width: '100%'
                  }}
                >
                  {user?.organization?.masterOrganization && (
                    <>
                      <ListItem>
                        <ListItemText
                          primary={<Typography color="text.secondary">Ip Address</Typography>}
                          secondary={<Typography variant="subtitle1">{siteData?.externalIp ? siteData?.externalIp : '-'}</Typography>}
                        />
                      </ListItem>
                    </>
                  )}
                  <ListItem>
                    <ListItemText
                      primary={<Typography color="text.secondary">Local Time Zone</Typography>}
                      secondary={<Typography variant="subtitle1">{siteData?.localTimezone || siteData?.serverTimezone || '-'}</Typography>}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary={<Typography color="text.secondary">Local Humidity</Typography>}
                      secondary={
                        <Typography variant="subtitle1">{siteData?.outsideHumidity ? `${siteData?.outsideHumidity}%` : '-'}</Typography>
                      }
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary={<Typography color="text.secondary">Local Weather</Typography>}
                      secondary={
                        <Typography variant="subtitle1">
                          {siteData?.outsideTemperature ? `${siteData?.outsideTemperature}°F` : '-'}
                        </Typography>
                      }
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary={<Typography color="text.secondary">Site Id</Typography>}
                      secondary={<Typography variant="subtitle1">{siteData?.siteIdentifier ? siteData?.siteIdentifier : '-'}</Typography>}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary={<Typography color="text.secondary">Last Online</Typography>}
                      secondary={
                        <Typography
                          variant="subtitle1"
                          sx={{
                            color:
                              siteData?.timeStamp && moment().diff(moment(siteData.timeStamp), 'minutes') > 30 ? 'success.main' : 'inherit'
                          }}
                        >
                          {siteData?.timeStamp ? moment(siteData.timeStamp).fromNow() : '-'}
                        </Typography>
                      }
                    />
                  </ListItem>
                </List>
              </Grid>
            </Grid>
          )}
        </Grid>

        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={value} onChange={handleChange} aria-label="basic tabs example" sx={{ px: 3, '& .MuiTab-root': { mb: 0.5 } }}>
              <Tab label="Overview" value={'overview'} />
              {siteData?.dlcType !== DLC_TYPE.DLC3 && <Tab label="Unit Settings" value={'unit_settings'} />}
              <Tab label="Wireless Settings" value={'lorawan_devices'} />
            </Tabs>
          </Box>
        </Box>

        <TableContainer>
          <MainCard sx={{ display: 'flex', flexDirection: 'column', margin: 3 }}>
            {value == 'overview' && (
              <TableWrapper>
                {restructedUnitData && restructedUnitData.length > 0 ? (
                  <TableComponent
                    columns={columns as Column[]}
                    data={restructedUnitData}
                    handleClick={() => {}}
                    isDataLoading={isIncidentsDataFetching || isUnitDataFetching}
                    loading={isIncidentsDataFetching || isUnitDataFetching}
                    rows={40}
                    setSearchToProps={() => {}}
                    setPerPageToProps={() => {}}
                    currentTime={formattedTime}
                    serverTimezone={siteData?.serverTimezone}
                  />
                ) : (
                  <TableComponent
                    columns={columns as Column[]}
                    data={[] as Unit[]}
                    handleClick={() => {}}
                    isDataLoading={false}
                    loading={false}
                    rows={40}
                    setSearchToProps={() => {}}
                    setPerPageToProps={() => {}}
                    currentTime={formattedTime}
                    serverTimezone={siteData?.serverTimezone}
                  />
                )}
              </TableWrapper>
            )}
            {value == 'unit_settings' && (
              <TableWrapper>
                <TemperatureControl rawUnitData={unitData} siteData={siteData} />
              </TableWrapper>
            )}
            {value == 'lorawan_devices' && (
              <TableWrapper>
                <LorawanDevices id={id} />
              </TableWrapper>
            )}
            {modal && (
              <Modal onClose={() => setModal(false)} open={modal} sx={{ '& .MuiPaper-root:focus': { outline: 'none' } }}>
                <MainCard content={false} modal sx={{ width: 550, height: 'auto', maxHeight: 'calc(100vh - 48px)' }}>
                  <OverrideForm
                    deviceId={deviceId}
                    closeModal={(value) => setModal(value)}
                    dlcType={siteData?.dlcType}
                    overridePayload={{
                      dlcType: siteData?.dlcType as DLC_TYPE,
                      txId: '',
                      type: 'update_unit_override',
                      data: {
                        unit_number: unitNumber,
                        expire_time: restructedUnitData.find((unit) => unit.unit === unitNumber)?.unitSetting.override_settings.expire_time,
                        set_temp: restructedUnitData.find((unit) => unit.unit === unitNumber)?.unitSetting.override_settings.set_temp
                      }
                    }}
                  />
                </MainCard>
              </Modal>
            )}
          </MainCard>
        </TableContainer>
      </Grid>
    </CustomCan>
  );
};
export default DlcDashboardView;
