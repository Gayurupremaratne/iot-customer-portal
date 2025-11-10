'use client';

import React, { FC, MouseEvent, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';

import {
  Autocomplete,
  Button,
  Grid,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  styled,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material';

// THIRD - PARTY
import {
  Column,
  Row,
  useExpanded,
  useFilters,
  useGlobalFilter,
  usePagination,
  useResizeColumns,
  useRowSelect,
  useSortBy,
  useTable
} from 'react-table';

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
  PowerOutlined
} from '@mui/icons-material';

import IconButton from '@components/@extended/IconButton';
import AlertDeleteModal from '@components/AlertDeleteModal';
import CustomCan from '@components/casl/CustomCan';
import FormModal from '@components/FormModal';
import { MainCard } from '@components/MainCard';
import ReactTable from '@components/ReactTable';
import ScrollX from '@components/ScrollX';
import { TablePagination } from '@components/third-party';
import { useDeleteDevice, useGetDevices, useGetDeviceTypes } from 'hooks/devices/device';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useGetZone } from 'hooks/zone/zone';
import { AddCircle, Edit, Setting2, Trash } from 'iconsax-react';
import { useParams, useRouter } from 'next/navigation';
import { LabelKeyObject } from 'react-csv/lib/core';
import DeviceForm from 'sections/device/form/device-form';
import SiteView from 'sections/site/SiteView';
import { AutoSuggestProps, DLC_TYPE, DropDownProps, FormActions } from 'types/common';
import { ThemeMode } from 'types/config';
import { Device, DeviceType, DeviceTypes, QueryParams } from 'types/device';
import { Site } from 'types/site';
import { Actions, Subjects } from 'types/user-permissions';
import { Zone } from 'types/zone';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { useAuthStore } from 'store/auth';
import { useTableFilters } from 'hooks/useTableFilters';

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

interface ZoneUseParams {
  perPage: number;
  pageNumber: number;
  hostName: string;
}

interface Props {
  columns: Column[];
  data: Device[];
  rows: number;
  isDataLoading: boolean;
  hostName: string;
  modalToggler: () => void;
  renderRowSubComponent: FC<any>;
  isDLC3: boolean;
}

function TableComponent({ columns, data, isDataLoading, hostName, renderRowSubComponent, isDLC3 }: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [siteModal, setSiteModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const { filters, updateFilters } = useTableFilters('devices');

  const params: ZoneUseParams = {
    pageNumber: 1,
    perPage: 100,
    hostName: hostName
  };

  const { isLoading: loadingZones, data: zoneList } = useGetZone(params);

  const { isLoading: loadingDeviceTypes, data: deviceTypesList } = useGetDeviceTypes();

  const getZones = () => {
    if (zoneList && zoneList?.data?.length > 0) {
      const zones = zoneList?.data?.map((data: Zone) => {
        return {
          id: data.id,
          label: data.name
        };
      });
      return zones as AutoSuggestProps[];
    }
    return [];
  };

  const getDeviceTypes = () => {
    if (deviceTypesList && deviceTypesList?.length > 0) {
      const deviceTypes = deviceTypesList?.map((data: DeviceType) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return deviceTypes as DropDownProps[];
    }
    return [];
  };

  const defaultColumn = useMemo(
    () => ({
      minWidth: 400,
      width: 900,
      maxWidth: 1000
    }),
    []
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    visibleColumns,
    allColumns,
    page,
    state: { expanded, hiddenColumns },
    preGlobalFilteredRows,
    setPageSize
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: 10,
        sortBy: [filters.sortBy ?? { id: 'hostName', desc: false }],
        hiddenColumns: ['deviceId']
      },
      defaultColumn
    },
    useGlobalFilter,
    useFilters,
    useSortBy,
    useExpanded,
    usePagination,
    useRowSelect,
    useResizeColumns
  );

  useEffect(() => {
    if (filters.perPage && filters.perPage > 0) {
      setPageSize(filters.perPage);
    }
  }, [filters.perPage]);

  useEffect(() => {
    if (matchDownSM) {
      setHiddenColumns(['deviceId']);
    } else {
      setHiddenColumns(['deviceId']);
    }
    // eslint-disable-next-line
  }, [matchDownSM]);

  useEffect(() => {
    if (filters?.hostName !== hostName) {
      updateFilters({ deviceType: '', hostName: hostName });
    }
  }, []);

  const headers: LabelKeyObject[] = [];
  allColumns.map((item) => {
    if (!hiddenColumns?.includes(item.id)) {
      headers.push({ label: item.Header as string, key: item.id });
    }
    return item;
  });

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 3, pb: 0 }}
        >
          <FormModal loading={false} modalToggler={setSiteModal} open={siteModal} closeOnBackDropClick={false}>
            <DeviceForm action={FormActions.ADD} closeModal={(value) => setSiteModal(value)} />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={filters.search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              updateFilters({ search: e });
            }}
            placeholder="Search by device name"
          />
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Select
              displayEmpty
              id="type"
              value={filters.deviceType === '' || !filters.deviceType ? 'ALL' : filters.deviceType}
              sx={{ width: '190px', height: '47px' }}
              onChange={(event: SelectChangeEvent<string>) => {
                if (event.target.value === 'ALL') {
                  updateFilters({ deviceType: '', hostName: hostName });
                } else {
                  updateFilters({ deviceType: event.target.value, hostName: hostName });
                }
              }}
              renderValue={(_selected) => {
                if (!filters.deviceType || filters.deviceType === '') {
                  return <Typography>All</Typography>;
                }

                const selectedType = getDeviceTypes().find((item) => item.label === filters.deviceType)?.label;
                return <Typography>{selectedType ? capitalizeFirstLetter(selectedType) : filters.deviceType}</Typography>;
              }}
            >
              <MenuItem key={1} value="ALL">
                <ListItemText primary={capitalizeFirstLetter('all')} />
              </MenuItem>
              {getDeviceTypes().map((column: DropDownProps) => (
                <MenuItem key={column.value} value={column.label}>
                  <ListItemText primary={capitalizeFirstLetter(column.label)} />
                </MenuItem>
              ))}
            </Select>
            <Autocomplete
              fullWidth
              id="zone"
              options={getZones()}
              value={getZones().find((zone) => zone.id === filters.zone) || null}
              sx={{
                width: '190px',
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
                updateFilters({ zone: newValue?.id as string });
              }}
              renderInput={(params) => <TextField {...params} placeholder="Filter By Zone" />}
            />
            {isDLC3 && (
              <CustomCan a={Subjects.DEVICE} I={Actions.create} isForbidden={false}>
                <Button
                  color="secondary"
                  onClick={() => {
                    setSiteModal(true);
                  }}
                  size="medium"
                  startIcon={<AddCircle />}
                  variant="contained"
                >
                  Add Device
                </Button>
              </CustomCan>
            )}
          </Stack>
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
            isDataLoading={isDataLoading || loadingZones || loadingDeviceTypes}
            data={data}
            page={page}
            visibleColumns={visibleColumns}
            renderRowSubComponent={renderRowSubComponent}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={(e) => {
              updateFilters({ sort: e });
            }}
            prepareRow={prepareRow}
            frontendSort={true}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const Devices = () => {
  const theme = useTheme();
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const mode = theme.palette.mode;
  const [open, setOpen] = useState<boolean>(false);
  const [device, setDevice] = useState<any>(null);
  const [deviceDeleteId, setDeviceDeleteId] = useState<any>('');
  const { filters, updateFilters } = useTableFilters('devices');
  const [siteModal, setSiteModal] = useState<boolean>(false);
  const deferredQuery = useDeferredValue(filters.search);
  const [isDLC3Site, setIsDLC3Site] = useState<boolean>(false);
  const prevCurrentPageRef = useRef<number | null>(null);
  const monitoringEnvironment = process.env.NEXT_PUBLIC_ENVIRONMENT;
  const { user } = useAuthStore();

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const deleteDevice = useDeleteDevice(logActivityChange);

  const deviceParams: QueryParams = {
    pageNumber: filters.pageNumber ?? 1,
    perPage: filters.perPage ?? 10,
    deviceName: deferredQuery,
    zoneId: filters.zone,
    deviceTypeName: filters.deviceType,
    hostName: id as string
  };

  const { isLoading: siteLoading, data: siteData } = useGetSiteByHostName(id as string);
  const { isLoading: loadingDevices, data: data, refetch: deviceRefetch, isFetching } = useGetDevices(deviceParams);

  useEffect(() => {
    if (siteData?.dlcType === DLC_TYPE.DLC3) {
      setIsDLC3Site(true);
    } else {
      setIsDLC3Site(false);
    }
  }, [siteData]);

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

  useEffect(() => {
    if (!loadingDevices) {
      updateFilters({ pageNumber: 1 });
      deviceRefetch();
    }
  }, [filters.perPage, deferredQuery, filters.zone, filters.deviceType, filters.sortBy]);

  useEffect(() => {
    if (filters.pageNumber !== prevCurrentPageRef.current) {
      deviceRefetch();
    }
    prevCurrentPageRef.current = filters.pageNumber;
  }, [filters.pageNumber]);

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async () => {
    deleteDevice
      .mutateAsync({
        id: deviceDeleteId,
        hostname: siteData?.hostName as string,
        monitoringEnvironment: monitoringEnvironment as string,
        user: { firstName: user?.firstName, lastName: user?.lastName },
        description: `Deleted device ${device?.deviceName}`,
        unitNumber: device?.unitNumber ?? null
      })
      .then(() => {
        setOpen(!open);
      });
  };

  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'id',
          accessor: 'deviceId',
          disableSortBy: true
        },
        {
          Header: 'Device Name',
          accessor: 'deviceName',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return <Stack>{values.deviceName ? <Typography variant="subtitle1">{values.deviceName}</Typography> : '-'}</Stack>;
          }
        },
        {
          Header: 'Device Type',
          accessor: 'deviceTypeName',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values.deviceTypeName ? (
              <Typography variant="subtitle1">{capitalizeFirstLetter(values.deviceTypeName)}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Device EUI',
          accessor: 'deviceEUI',
          disableSortBy: true
        },
        {
          Header: 'Zone(s)',
          accessor: 'zoneName',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.zoneName ? (
              <Typography variant="subtitle1">{values?.zoneName}</Typography>
            ) : values?.zones.length > 0 ? (
              <Typography variant="subtitle1">{values?.zones.map((zone: Zone) => `${zone.name}, `)}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Power Status',
          accessor: 'powerStatus',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Device> }) => {
            const device = row.original;

            if (device.externalPowerSource === undefined || device.externalPowerSource === null) {
              return (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <PowerOff fontSize="small" />
                  <Typography variant="subtitle1">No Power</Typography>
                </Stack>
              );
            }

            if (!device.externalPowerSource) {
              const BatteryIcon = getBatteryIcon(device?.batteryLevel ?? 0);
              return (
                <Stack direction="row" alignItems="center" spacing={1}>
                  <BatteryIcon color="success" fontSize="small" />
                  <Typography variant="subtitle1">{`Battery: ${device?.batteryLevel}%`}</Typography>
                </Stack>
              );
            }

            return (
              <Stack direction="row" alignItems="center" spacing={1}>
                <PowerOutlined fontSize="small" />
                <Typography variant="subtitle1">Plug In</Typography>
              </Stack>
            );
          }
        },
        {
          Header: 'Device Profile',
          accessor: 'deviceProfileName',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.deviceProfileName ? <Typography variant="subtitle1">{values.deviceProfileName}</Typography> : '-';
          }
        },
        {
          Header: 'Last Updated At',
          accessor: 'lastUpdated',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;

            if (!values?.lastUpdated) {
              return '-';
            }

            try {
              const formattedDateTime = formatDateTime(values.lastUpdated, 'datetime');
              return `${formattedDateTime} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`;
            } catch (error) {
              return '-';
            }
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Device> }) => {
            const device = row.original;

            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.DEVICE} I={Actions.read} isForbidden={false}>
                  {device.deviceTypeName === DeviceTypes.TSTAT && (
                    <Tooltip
                      componentsProps={{
                        tooltip: {
                          sx: {
                            backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                            opacity: 0.9
                          }
                        }
                      }}
                      title="Device control"
                    >
                      <IconButton
                        color="primary"
                        onClick={(e: MouseEvent<HTMLButtonElement>) => {
                          e.stopPropagation();
                          router.push(`device/${device.deviceId}`);
                        }}
                      >
                        <Setting2 />
                      </IconButton>
                    </Tooltip>
                  )}

                  {device.deviceTypeName === DeviceTypes.SENSOR && (
                    <Tooltip
                      componentsProps={{
                        tooltip: {
                          sx: {
                            backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                            opacity: 0.9
                          }
                        }
                      }}
                      title="Device control"
                    >
                      <IconButton
                        color="primary"
                        onClick={(e: MouseEvent<HTMLButtonElement>) => {
                          e.stopPropagation();

                          router.push(`sensor/${device.deviceId}`);
                        }}
                      >
                        <Setting2 />
                      </IconButton>
                    </Tooltip>
                  )}
                </CustomCan>
                <CustomCan a={Subjects.DEVICE} I={Actions.update} isForbidden={false}>
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Edit"
                  >
                    <IconButton
                      color="primary"
                      onClick={(e: MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation();

                        setDevice(device);
                        setSiteModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.DEVICE} I={Actions.delete} isForbidden={false}>
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Delete"
                  >
                    <IconButton
                      color="error"
                      onClick={(e: MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation();
                        handleClose();
                        setDevice(row.original);

                        setDeviceDeleteId(device.deviceId);
                      }}
                    >
                      <Trash />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
              </Stack>
            );
          }
        }
      ] as Column[],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  const renderRowSubComponent = useCallback(() => <SiteView data={{} as Site} />, []);
  return (
    <CustomCan a={Subjects.DEVICE} I={Actions.read} isForbidden={true}>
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
            {data?.data ? (
              <TableComponent
                columns={columns}
                data={data?.data}
                isDataLoading={loadingDevices || isFetching || siteLoading}
                hostName={id as string}
                modalToggler={() => {
                  setSiteModal(true);
                  setDevice(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={data?.meta.total}
                isDLC3={isDLC3Site}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                isDataLoading={loadingDevices}
                hostName={id as string}
                modalToggler={() => {
                  setSiteModal(true);
                  setDevice(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={0}
                isDLC3={false}
              />
            )}
          </TableWrapper>
          <Stack sx={{ mt: 'auto' }}>
            <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' } }}>
              <Grid sx={{ p: 4, py: 3 }}>
                <TablePagination
                  gotoPage={(e) => {
                    updateFilters({ pageNumber: e + 1 });
                  }}
                  pageIndex={filters.pageNumber ? filters.pageNumber - 1 : 1}
                  pageSize={filters.perPage ?? 10}
                  rows={data?.meta?.total as number}
                  setPageSize={(e) => {
                    updateFilters({ perPage: e });
                  }}
                  totalItems={data?.meta?.total as number}
                />
              </Grid>
            </TableRow>
          </Stack>
        </Grid>
        {device && siteData?.hostName && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete()}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={`Are you sure you want to delete ${device.deviceName}?`}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this device will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
        <FormModal loading={false} modalToggler={setSiteModal} open={siteModal} closeOnBackDropClick={false}>
          <DeviceForm action={FormActions.EDIT} closeModal={(value) => setSiteModal(value)} deviceId={device?.deviceId} />
        </FormModal>
      </MainCard>
    </CustomCan>
  );
};

export default Devices;
