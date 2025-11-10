'use client';

import React, { FC, useDeferredValue, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Grid,
  styled,
  useTheme,
  Typography,
  TableRow,
  useMediaQuery,
  Chip,
  Autocomplete,
  TextField,
  CircularProgress,
  Tooltip
} from '@mui/material';

// THIRD - PARTY
import { useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row, Column } from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import _ from 'lodash';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { useGetBatteryDevices } from 'hooks/battery-devices/battery-devices';
import { BatteryDeviceQueryParams, BatteryDevice, DeviceProfile } from 'types/device';
import { formatDateTime } from 'utils/formatter';
import { Battery0Bar, Battery2Bar, BatteryFull } from '@mui/icons-material';
import { CalendarToday } from '@mui/icons-material';
import { SiteFilterParams } from 'types/site';
import { DropDownProps } from 'types/common';
import { useGetSiteForFilter } from 'hooks/site/site';
import { useSocketStore } from 'store/socket';
import { useQueryClient } from '@tanstack/react-query';
import { useGetDeviceProfiles } from 'hooks/lorawan/lorawan';
import { enqueueSnackbar } from 'notistack';

// WebSocket subscription configuration
const WS_SUBSCRIPTION_CONFIG = {
  domain: 'battery-monitor',
  target: 'battery-level-change'
} as const;

// Battery level filter options
const BATTERY_LEVEL_OPTIONS = [
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
  { value: 'critical', label: 'Critical' }
] as const;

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
  data: BatteryDevice[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  setSortByToProps: (index: string) => void;
  setSiteToProps: (index: string) => void;
  setTypeToProps: (index: string) => void;
  setLevelToProps: (index: string) => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({
  columns,
  data,
  perPage,
  isDataLoading,
  setSortByToProps,
  setSiteToProps,
  setTypeToProps,
  setLevelToProps
}: Props) {
  const theme = useTheme();
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [sites, setSites] = useState<DropDownProps[]>([]);
  const deferredQuery = useDeferredValue(search);

  const {
    getTableProps,
    getTableBodyProps,
    setPageSize,
    headerGroups,
    prepareRow,
    visibleColumns,
    page,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: perPage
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
    setPageSize(perPage);
  }, [perPage]);

  const params: SiteFilterParams = {
    limit: 30,
    search: deferredQuery
  };

  const { isFetching: loadingSites, data: sitesList } = useGetSiteForFilter(params);
  const { isLoading: loadingDeviceProfiles, data: deviceProfileList } = useGetDeviceProfiles();

  useEffect(() => {
    if (!loadingSites && sitesList && sitesList.length > 0) {
      const sites = sitesList
        .map((data: any) => ({
          value: data?.nickName,
          label: data?.hostName
        }))
        .sort((a, b) => a?.label?.localeCompare(b?.label, undefined, { numeric: true, sensitivity: 'base' }));

      setSites(sites);

      return;
    }
    setSites([]);
  }, [sitesList, loadingSites]);

  const getDeviceProfiles = () => {
    if (deviceProfileList && deviceProfileList?.length > 0) {
      const deviceProfiles = deviceProfileList?.map((data: DeviceProfile) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return deviceProfiles as DropDownProps[];
    }
    return [];
  };

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={1} sx={{ p: 3, pb: 0 }}>
          {/* <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">Device Monitoring</Typography>
          </div> */}
          <Autocomplete
            fullWidth
            id="sites"
            options={sites}
            loading={loadingSites}
            loadingText="Loading sites..."
            getOptionLabel={(option) => option.label || ''}
            isOptionEqualToValue={(option, value) => option.value === value.value}
            filterOptions={(options, { inputValue }) => {
              const inputLower = inputValue.toLowerCase();
              return options.filter(
                (option) =>
                  (option.label || '').toLowerCase().includes(inputLower) ||
                  String(option.value || '')
                    .toLowerCase()
                    .includes(inputLower)
              );
            }}
            sx={{
              width: '200px',
              height: '47px',
              '& .MuiOutlinedInput-root': {
                p: 0.8
              },
              '& .MuiAutocomplete-tag': {
                bgcolor: 'primary.lighter',
                border: '1px solid',
                borderColor: 'primary.light',
                '& .MuiSvgIcon-root': {
                  color: 'primary.main',
                  '&:hover': {
                    color: 'primary.dark'
                  }
                }
              }
            }}
            onChange={(event, newValue) => {
              setSiteToProps(newValue?.value as string);
            }}
            onInputChange={(event, newInputValue) => {
              setSearch(newInputValue);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Site"
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingSites ? <CircularProgress color="inherit" size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  )
                }}
              />
            )}
          />
          <Autocomplete
            fullWidth
            id="deviceProfileId"
            options={getDeviceProfiles()}
            loading={loadingDeviceProfiles}
            loadingText="Loading device profiles..."
            getOptionLabel={(option: DropDownProps) => option.label || ''}
            isOptionEqualToValue={(option: DropDownProps, value: DropDownProps) => option.label === value.label}
            sx={{
              width: '200px',
              height: '47px',
              '& .MuiOutlinedInput-root': {
                p: 0.8
              }
            }}
            onChange={(event, newValue) => {
              setTypeToProps(newValue?.label as string);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Device Model"
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingDeviceProfiles ? <CircularProgress color="inherit" size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  )
                }}
              />
            )}
          />

          <Autocomplete
            fullWidth
            id="level"
            options={BATTERY_LEVEL_OPTIONS}
            loading={false}
            getOptionLabel={(option: DropDownProps) => option.label || ''}
            isOptionEqualToValue={(option: DropDownProps, value: DropDownProps) => option.value === value.value}
            sx={{
              width: '200px',
              height: '47px',
              '& .MuiOutlinedInput-root': {
                p: 0.8
              }
            }}
            onChange={(event, newValue) => {
              setLevelToProps(newValue?.value as string);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Battery Level"
                InputProps={{
                  ...params.InputProps,
                  endAdornment: <>{params.InputProps.endAdornment}</>
                }}
              />
            )}
          />
        </Stack>
        <ScrollX
          sx={{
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
            setSortByToProps={setSortByToProps}
            prepareRow={prepareRow}
            frontendSort={false}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const calculateBatteryPrediction = (batteryPrediction: number): { days: number; color: string; displayText: string } => {
  const remainingDays = batteryPrediction;

  let color;
  if (remainingDays <= 7) {
    color = 'error.main';
  } else if (remainingDays <= 30) {
    color = 'warning.main';
  } else {
    color = 'text.primary';
  }

  // Convert days to user-friendly format
  let displayText: string;
  if (remainingDays >= 365) {
    const years = Math.floor(remainingDays / 365);
    const days = remainingDays % 365;

    if (days === 0) {
      displayText = `${years} ${years === 1 ? 'year' : 'years'}`;
    } else {
      displayText = `${years} ${years === 1 ? 'year' : 'years'} ${days} ${days === 1 ? 'day' : 'days'}`;
    }
  } else {
    displayText = `${remainingDays} ${remainingDays === 1 ? 'day' : 'days'}`;
  }

  return { days: remainingDays, color, displayText };
};

const BatteryDevices = () => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [perPage, setPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [site, setSite] = useState<string>();
  const [type, setType] = useState<string>();
  const [level, setLevel] = useState<string>();
  const socket = useSocketStore((state) => state.socket);

  const batteryDeviceParams: BatteryDeviceQueryParams = {
    siteId: site,
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    type: type,
    level: level
  };

  const {
    isLoading: isDataLoading,
    data: batteryDeviceData,
    isFetching,
    refetch: batteryDeviceRefetch
  } = useGetBatteryDevices(batteryDeviceParams);

  // WebSocket listener for device updates
  useEffect(() => {
    if (!socket || !batteryDeviceData?.data) {
      return;
    }

    // Join the battery-monitor room
    socket.emit('subscribeToWSData', WS_SUBSCRIPTION_CONFIG);

    const handleDeviceUpdate = (data: any) => {
      if (data.devEUI && batteryDeviceData?.data) {
        const matchingDevice = batteryDeviceData.data.find((device: BatteryDevice) => device.devEUI === data.devEUI);

        if (matchingDevice) {
          queryClient.setQueryData(['battery-devices', batteryDeviceParams], (oldData: any) => {
            if (!oldData?.data) {
              return oldData;
            }

            const updatedData = oldData.data.map((device: BatteryDevice) => {
              if (device.devEUI === data.devEUI) {
                return {
                  ...device,
                  batteryLevel: data.batteryLevel || device.batteryLevel,
                  updatedAt: data.updatedAt || device.updatedAt
                };
              }
              return device;
            });

            return {
              ...oldData,
              data: updatedData
            };
          });
        }
      }
    };

    socket.on('battery-level-change', handleDeviceUpdate);

    return () => {
      socket.emit('unsubscribeFromWSData', WS_SUBSCRIPTION_CONFIG);
      socket.off('battery-level-change', handleDeviceUpdate);
    };
  }, [socket, batteryDeviceData?.data, queryClient]);

  useEffect(() => {
    batteryDeviceRefetch();
  }, [sortBy, perPage, currentPage, site, type, level]);

  const columns = React.useMemo(
    () => [
      {
        Header: 'Device Model',
        accessor: 'deviceModel',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;
          return (
            <Stack alignItems="flex-start" direction="row" spacing={1}>
              <Typography variant="subtitle1">{values.type || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'EUI Number',
        accessor: 'euiNumber',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;
          const handleCopy = () => {
            if (values.devEUI) {
              navigator.clipboard.writeText(values.devEUI);
              enqueueSnackbar('Device EUI copied to clipboard', { variant: 'success' });
            }
          };

          return (
            <Stack alignItems="flex-start" direction="column" spacing={1}>
              <Tooltip title="Copy EUI" placement="bottom">
                <Chip
                  label={values.devEUI || '-'}
                  onClick={handleCopy}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: theme.palette.action.hover
                    },
                    maxWidth: '200px',
                    borderRadius: '6px',
                    '& .MuiChip-label': {
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }
                  }}
                  size="small"
                  variant="filled"
                />
              </Tooltip>
            </Stack>
          );
        }
      },
      {
        Header: 'Location',
        accessor: 'location',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;
          return (
            <Stack alignItems="flex-start" direction="column" spacing={1}>
              <Typography variant="subtitle1">{values.siteName || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Battery Level',
        accessor: 'batteryLevel',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;
          const batteryLevel = values.batteryLevel;

          // Determine battery level category and colors
          let batteryIcon;
          let chipColor;
          let chipBgColor;
          const textColor = theme.palette.text.primary;

          if (batteryLevel <= 5) {
            batteryIcon = <Battery0Bar sx={{ color: theme.palette.error.main, fontSize: 20 }} />;
            chipColor = theme.palette.error.main;
            chipBgColor = theme.palette.error.main;
          } else if (batteryLevel <= 10 && batteryLevel > 5) {
            batteryIcon = <Battery2Bar sx={{ color: theme.palette.warning.main, fontSize: 20 }} />;
            chipColor = theme.palette.warning.main;
            chipBgColor = theme.palette.warning.main;
          } else {
            batteryIcon = <BatteryFull sx={{ color: theme.palette.success.main, fontSize: 20 }} />;
            chipColor = theme.palette.success.main;
            chipBgColor = theme.palette.success.light;
          }

          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              {batteryIcon}
              <Chip
                label={`${Math.round(batteryLevel)}%`}
                sx={{
                  bgcolor: chipBgColor,
                  borderColor: chipColor,
                  color: textColor,
                  minWidth: '60px',
                  '& .MuiChip-label': {
                    fontWeight: 500
                  }
                }}
                variant="outlined"
                size="small"
              />
            </Stack>
          );
        }
      },
      {
        Header: 'Last Seen',
        accessor: 'lastSeen',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{values.updatedAt ? formatDateTime(values.updatedAt, 'datetime') : '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Prediction',
        accessor: 'batteryPrediction',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as BatteryDevice;

          if (!values.batteryPrediction || values.batteryPrediction === 0) {
            return (
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1" color="text.secondary">
                  No data
                </Typography>
              </Stack>
            );
          }

          const prediction = calculateBatteryPrediction(values.batteryPrediction || 0);

          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <CalendarToday sx={{ fontSize: 16, color: 'text.secondary' }} />
              <Typography variant="subtitle1" sx={{ color: prediction.color, fontWeight: prediction.days <= 7 ? 600 : 400 }}>
                {prediction.displayText}
              </Typography>
            </Stack>
          );
        }
      }
    ],
    [theme]
  );

  return (
    <CustomCan a={Subjects.INCIDENT} I={Actions.read} isForbidden={true}>
      <MainCard
        border={true}
        content={false}
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: 0
        }}
      >
        <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
          <TableWrapper>
            {batteryDeviceData?.data ? (
              <TableComponent
                columns={columns as Column[]}
                data={batteryDeviceData.data}
                isDataLoading={isDataLoading || isFetching}
                rows={10}
                perPage={perPage}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                loading={isDataLoading}
                setSiteToProps={(e) => setSite(e)}
                setTypeToProps={(e) => setType(e)}
                setLevelToProps={(e) => setLevel(e)}
              />
            ) : (
              <TableComponent
                columns={columns as Column[]}
                data={[]}
                isDataLoading={isDataLoading}
                perPage={perPage}
                rows={0}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                loading={isDataLoading}
                setSiteToProps={() => {}}
                setTypeToProps={() => {}}
                setLevelToProps={() => {}}
              />
            )}
          </TableWrapper>
          <Stack sx={{ mt: 'auto' }}>
            <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' } }}>
              <Grid sx={{ p: 4, py: 3 }}>
                <TablePagination
                  gotoPage={(e) => {
                    setCurrentPage(e + 1);
                  }}
                  pageIndex={currentPage ? currentPage - 1 : 1}
                  pageSize={perPage}
                  rows={batteryDeviceData?.meta?.total as number}
                  setPageSize={(e) => {
                    setPerPage(e);
                  }}
                  totalItems={batteryDeviceData?.meta?.total as number}
                />
              </Grid>
            </TableRow>
          </Stack>
        </Grid>
      </MainCard>
    </CustomCan>
  );
};

export default BatteryDevices;
