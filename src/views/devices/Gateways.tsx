'use client';

import React, { FC, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Stack, TableRow, Typography, Grid, useMediaQuery, styled, useTheme, Button, Tooltip } from '@mui/material';

// THIRD - PARTY
import {
  Column,
  SortingRule,
  useExpanded,
  useFilters,
  useGlobalFilter,
  usePagination,
  useResizeColumns,
  useRowSelect,
  useSortBy,
  useTable,
  Row
} from 'react-table';

import { PowerOff, PowerOutlined } from '@mui/icons-material';

import ReactTable from '@components/ReactTable';
import SiteView from 'sections/site/SiteView';
import { Site } from 'types/site';
import { MainCard } from '@components/MainCard';
import { TablePagination } from '@components/third-party';
import FormModal from '@components/FormModal';
import ScrollX from '@components/ScrollX';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { AddCircle, Trash } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import { Device } from 'types/device';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { LabelKeyObject } from 'react-csv/lib/core';
import { useParams } from 'next/navigation';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import GatewayForm from 'sections/gateway/form/device-form';
import { useDeleteGatewayById, useGetGateways } from 'hooks/lorawan/lorawan';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { formatDateTime } from 'utils/formatter';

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
  data: Device[];
  rows: number;
  perPage: number;
  isDataLoading: boolean;
  hostName: string;
  setZoneToProps: (index: string) => void;
  setDeviceTypetoProps: (index: string) => void;
  setSearchToProps: (index: string) => void;
  setSortByToProps: (index: string) => void;
  modalToggler: () => void;
  renderRowSubComponent: FC<any>;
  gatewayRefetch?: () => void;
}

function TableComponent({
  columns,
  data,
  isDataLoading,
  renderRowSubComponent,
  setSearchToProps,
  setSortByToProps,
  gatewayRefetch
}: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [siteModal, setSiteModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [sortBy, _setSortBy] = useState<SortingRule<{}>>({ id: 'hostName', desc: false });
  const [search, setSearch] = useState('');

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
    preGlobalFilteredRows
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: 10,
        sortBy: [sortBy],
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
    if (matchDownSM) {
      setHiddenColumns(['deviceId']);
    } else {
      setHiddenColumns(['deviceId']);
    }
    // eslint-disable-next-line
  }, [matchDownSM]);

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
            <GatewayForm
              closeModal={(value) => {
                setSiteModal(value);
                if (gatewayRefetch) {
                  gatewayRefetch();
                }
              }}
            />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
            placeholder="Search by gateway name"
          />
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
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
                Add Gateway
              </Button>
            </CustomCan>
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
            isDataLoading={isDataLoading}
            data={data}
            page={page}
            visibleColumns={visibleColumns}
            renderRowSubComponent={renderRowSubComponent}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={setSortByToProps}
            prepareRow={prepareRow}
            frontendSort={true}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const Gateways = () => {
  const { user } = useAuthStore();
  const theme = useTheme();
  const params = useParams();
  const { id } = params;
  const mode = theme.palette.mode;
  const [open, setOpen] = useState<boolean>(false);
  const [device, setDevice] = useState<any>(null);
  const [deviceDeleteId, setDeviceDeleteId] = useState<any>('');
  const [zone, setZone] = useState<string | null>(null);
  const [deviceType, setDeviceType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [search, setSearch] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const prevSearchRef = useRef<string | null>(null);
  const prevZoneRef = useRef<string | null>(null);
  const prevDeviceTypeRef = useRef<string | null>(null);
  const prevCurrentPageRef = useRef<number | null>(null);
  const prevPerPageRef = useRef<number | null>(null);
  const prevSortByRef = useRef<string | null>(null);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const deleteGateway = useDeleteGatewayById(logActivityChange);

  const gatewayQuery = `limit=1&search=${id}`;
  const { isLoading: loadingGateways, data: gatewayData, refetch: gatewayRefetch, isFetching } = useGetGateways(gatewayQuery);

  useEffect(() => {
    if (prevSearchRef.current && search !== prevSearchRef.current) {
      setCurrentPage(1);
      gatewayRefetch();
    }
    if (deviceType !== prevDeviceTypeRef.current) {
      setCurrentPage(1);
      gatewayRefetch();
    }
    if (zone !== prevZoneRef.current) {
      setCurrentPage(1);
      gatewayRefetch();
    }
    if (perPage !== prevPerPageRef.current) {
      setCurrentPage(1);
      gatewayRefetch();
    }
    if (sortBy !== prevSortByRef.current) {
      setCurrentPage(1);
      gatewayRefetch();
    }
    prevSortByRef.current = sortBy;
    prevPerPageRef.current = perPage;
    prevSearchRef.current = search;
    prevZoneRef.current = zone;
    prevDeviceTypeRef.current = deviceType;
  }, [perPage, search, zone, deviceType, sortBy]);

  useEffect(() => {
    if (currentPage !== prevCurrentPageRef.current) {
      gatewayRefetch();
    }
    prevCurrentPageRef.current = currentPage;
  }, [currentPage]);

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async () => {
    if (!user) {
      console.error('User not authenticated');
      return;
    }

    try {
      const payload = {
        gatewayId: deviceDeleteId,
        hostName: id.toString(),
        unitNumber: gatewayData?.id
      };

      await deleteGateway.mutateAsync({ user, payload, description: `Delete gateway ${deviceDeleteId}` });

      setOpen(false);
      gatewayRefetch();
    } catch (error) {
      console.error('Error deleting gateway:', error);
    }
  };
  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'Gateway Name',
          accessor: 'name',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return <Stack>{values.name ? <Typography variant="subtitle1">{values.name}</Typography> : '-'}</Stack>;
          }
        },
        {
          Header: 'Gateway ID',
          accessor: 'gatewayId',
          disableSortBy: true
        },
        {
          Header: 'Last Updated At',
          accessor: 'lastSeenAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            if (!values.lastSeenAt) {
              return '-';
            }
            try {
              const formattedDateTime = formatDateTime(values.lastSeenAt, 'datetime');
              return `${formattedDateTime} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`;
            } catch (error) {
              return '-';
            }
          }
        },
        {
          Header: 'Power Status',
          accessor: 'state',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values.state === 'ONLINE' ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <PowerOutlined fontSize="small" />
                <Typography variant="subtitle1">ONLINE</Typography>
              </Stack>
            ) : (
              <Stack direction="row" alignItems="center" spacing={1}>
                <PowerOff fontSize="small" />
                <Typography variant="subtitle1">OFFLINE</Typography>
              </Stack>
            );
          }
        },
        {
          Header: 'Device Type',
          accessor: 'deviceProfileName',
          Cell: () => <Typography variant="subtitle1">Gateway</Typography>
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Device> }) => {
            const { values } = row;

            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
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

                        setDeviceDeleteId(values.gatewayId);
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
            {gatewayData?.data ? (
              <TableComponent
                columns={columns}
                data={gatewayData?.data}
                isDataLoading={loadingGateways || isFetching}
                hostName={id as string}
                modalToggler={() => {
                  setDevice(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={gatewayData?.data.length}
                setZoneToProps={(e) => setZone(e)}
                setDeviceTypetoProps={(e) => {
                  setDeviceType(e);
                }}
                perPage={perPage}
                setSearchToProps={(e) => setSearch(e)}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                gatewayRefetch={gatewayRefetch}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                isDataLoading={loadingGateways}
                hostName={id as string}
                modalToggler={() => {
                  setDevice(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={0}
                setZoneToProps={(e) => setZone(e)}
                setDeviceTypetoProps={() => {}}
                setSearchToProps={() => {}}
                setSortByToProps={() => {}}
                perPage={0}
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
                  rows={gatewayData?.data?.length as number}
                  setPageSize={(e) => {
                    setPerPage(e);
                  }}
                  totalItems={gatewayData?.data?.length as number}
                />
              </Grid>
            </TableRow>
          </Stack>
        </Grid>
        {device && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete()}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={'Are you sure you want to delete the gateway?'}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this device will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
      </MainCard>
    </CustomCan>
  );
};

export default Gateways;
