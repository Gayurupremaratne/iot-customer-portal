'use client';

import React, { FC, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Stack,
  Grid,
  styled,
  useTheme,
  Typography,
  TableRow,
  useMediaQuery,
  Chip,
  Tooltip,
  Box,
  IconButton,
  CircularProgress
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
import moment from 'moment';
import { useTableFilters } from 'hooks/useTableFilters';
import { Site } from 'types/site';
import { Customer } from 'types/customer';
import { DLC_TYPE } from 'types/common';
import EllipsisText from 'utils/EllipsisText';
import { capitalizeFirstLetter } from 'utils/formatter';
import { ContentCopy } from '@mui/icons-material';
import { enqueueSnackbar } from 'notistack';
import SiteView from 'sections/site/SiteView';
import { useCustomerStore } from 'store/customer';
import { useGetSiteOverviewData } from 'hooks/site-analytics/site-analytics';
import { useRouter } from 'next/navigation';
import { roundToOneDecimal } from 'utils/converter';
import { SiteOverviewUseParams } from 'types/site-analytics';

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
  data: Site[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  isRefetching: boolean;
  isStale: boolean;
  setSortByToProps: (index: string) => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({ columns, data, perPage, isDataLoading, isRefetching, isStale, setSortByToProps }: Props) {
  const theme = useTheme();
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  // Ensure data is always a valid array
  const safeData = useMemo(() => {
    if (!Array.isArray(data)) {
      return [];
    }
    return data;
  }, [data]);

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
      data: safeData,
      filterTypes,
      initialState: {
        pageSize: perPage > 0 ? perPage : 10
      }
    },
    useGlobalFilter,
    useFilters,
    useSortBy,
    useExpanded,
    usePagination,
    useRowSelect
  );
  const router = useRouter();

  // Calculate dynamic table height based on number of rows (cap at 10)
  const tableHeightPx = useMemo(() => {
    const headerHeight = 56; // approx MUI table header height
    const rowHeight = 80; // approx MUI table row height
    const padding = 8; // small extra padding
    const visibleRows = Math.min(page?.length ?? 0, 10);
    return headerHeight + rowHeight * visibleRows + padding;
  }, [page?.length]);

  useEffect(() => {
    setPageSize(perPage > 0 ? perPage : 10);
  }, [perPage]);

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          spacing={1}
          sx={{ p: 3, pb: 0 }}
          justifyContent="space-between"
        >
          <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">Sites Overview</Typography>
          </div>
        </Stack>
        <ScrollX sx={{ height: `${tableHeightPx}px` }}>
          {isRefetching || isDataLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <CircularProgress />
            </Box>
          ) : (
            <ReactTable
              headerGroups={headerGroups}
              isDataLoading={isDataLoading}
              data={safeData}
              page={page}
              visibleColumns={visibleColumns}
              expanded={expanded}
              getTableProps={getTableProps}
              getTableBodyProps={getTableBodyProps}
              setSortByToProps={setSortByToProps}
              prepareRow={prepareRow}
              frontendSort={false}
              isRefetching={isRefetching}
              isStale={isStale}
              handleOnRowClick={(e) => {
                router.push(`${e?.hostName}/overview`);
              }}
            />
          )}
        </ScrollX>
      </Stack>
    </>
  );
}

const SitesOverview = () => {
  const theme = useTheme();
  const [loading] = useState(false);
  const { customers } = useCustomerStore();
  const { filters, updateFilters } = useTableFilters('site-analytics');
  const prevOrganizationRef = useRef<string | null>(null);
  const prevFilterByRef = useRef<string | null>(null);

  const params: SiteOverviewUseParams = {
    pageNumber: (filters.pageNumber as number) ?? 1,
    perPage: filters.perPage ?? 5,
    sortBy: filters.sort,
    filterBy: filters.filterBy,
    siteStatus: filters.siteStatus
  };

  const { isLoading: loadingSites, data: data, isRefetching, isStale } = useGetSiteOverviewData(params);

  // only trigger site refetch if previous search is not same as current search
  useEffect(() => {
    if (filters.organizationId != prevOrganizationRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.filterBy != prevFilterByRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    prevOrganizationRef.current = filters.organizationId;
    prevFilterByRef.current = filters.filterBy;
  }, [filters.organizationId, filters.pageNumber, filters.filterBy, filters.perPage, filters.siteStatus]);

  useEffect(() => {
    if (data && data?.data && Array.isArray(data.data) && data.data.length > 0) {
      try {
        data.data.forEach((site: Site) => {
          if (site && typeof site === 'object') {
            if (Array.isArray(customers) && customers?.length > 0) {
              const customer = customers.find((customer: Customer) => customer?.id === site.organizationId);
              site.organizationName = customer?.name || '';
            } else if (!_.isEmpty(customers) && typeof customers === 'object' && 'name' in customers) {
              site.organizationName = (customers as any).name || '';
            }
          }
        });
      } catch (error) {
        console.error('Error processing site data:', error);
      }
    }
  }, [customers, data]);

  const textRef = useRef<HTMLDivElement>(null);
  const [_isOverflowed, setIsOverflowed] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      setIsOverflowed(el.scrollWidth > el.clientWidth);
    }
  }, [data]);

  const columns = React.useMemo(
    () =>
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [
        {
          id: 'nickName',
          title: 'Site Information',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Site Information">
              <div>Site Information</div>
            </Tooltip>
          ),
          accessor: 'nickName',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;

            const addressParts = [values.address1 || '', values.address2 || '', values.city || ''].filter(
              (part) => part && part.trim() !== ''
            );
            const stateCode = values.state?.split(' - ').pop() || '';
            const locationLine = [...addressParts, stateCode].filter(Boolean).join(', ');

            const dlcMap: Record<string, { text: string; color: string }> = {
              [DLC_TYPE.DLC1]: { text: 'D1', color: theme.palette.grey[500] },
              [DLC_TYPE.DLC2]: { text: 'D2', color: theme.palette.success.main },
              [DLC_TYPE.DLC3]: { text: 'D3', color: theme.palette.primary.main }
            };
            const { text: dlcText, color: dlcColor } = dlcMap[values.dlcType as string] ?? {
              text: '-',
              color: theme.palette.grey[500]
            };

            return (
              <Stack width="100%" direction="column" spacing={0.5} sx={{ overflow: 'hidden' }}>
                <Stack alignItems="center" direction="row" spacing={1} sx={{ minWidth: 0 }}>
                  <Tooltip title={values.dlcType || ''}>
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        border: `2px solid ${dlcColor}`,
                        color: dlcColor,
                        backgroundColor: 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        flexShrink: 0
                      }}
                    >
                      {dlcText}
                    </Box>
                  </Tooltip>

                  {!_.isEmpty(values?.nickName) ? (
                    <Stack direction="row" spacing={0.4} alignItems="center">
                      <EllipsisText variant="h5" maxWidth="180px" text={capitalizeFirstLetter(values?.nickName || '')} />
                      {values?.nickName && (
                        <Tooltip title="Copy">
                          <IconButton
                            size="small"
                            color="secondary"
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              padding: '2px',
                              minWidth: '16px',
                              width: '16px',
                              height: '16px'
                            }}
                            onClick={(e: MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(values.nickName);
                              enqueueSnackbar('Site nickname copied to clipboard', { variant: 'success' });
                            }}
                          >
                            <ContentCopy sx={{ fontSize: '14px' }} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Stack>
                  ) : (
                    <Typography variant="h5" sx={{ width: '100%', textAlign: 'left' }}>
                      -
                    </Typography>
                  )}
                </Stack>

                {!_.isEmpty(values?.hostName) && (
                  <Stack direction="row" spacing={0.4} alignItems="center">
                    <Typography
                      variant="body1"
                      color="primary.main"
                      sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {values.hostName}
                    </Typography>
                    {values.hostName && (
                      <Tooltip title="Copy">
                        <IconButton
                          size="small"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '2px',
                            minWidth: '16px',
                            width: '16px',
                            height: '16px'
                          }}
                          onClick={(e: MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(values.hostName);
                            enqueueSnackbar('Site copied to clipboard', { variant: 'success' });
                          }}
                        >
                          <ContentCopy sx={{ fontSize: '14px' }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Stack>
                )}

                {!_.isEmpty(locationLine) ? (
                  <Stack direction="row" spacing={0.4} alignItems="center">
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                    >
                      {locationLine}
                    </Typography>
                    {locationLine && (
                      <Tooltip title="Copy">
                        <IconButton
                          size="small"
                          color="secondary"
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '2px',
                            minWidth: '16px',
                            width: '16px',
                            height: '16px'
                          }}
                          onClick={(e: MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(locationLine);
                            enqueueSnackbar('Location copied to clipboard', { variant: 'success' });
                          }}
                        >
                          <ContentCopy sx={{ fontSize: '14px' }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    -
                  </Typography>
                )}
              </Stack>
            );
          }
        },
        {
          id: 'organizationName',
          title: 'Group',
          Header: () => (
            <Tooltip arrow title="Organization">
              <div>Group</div>
            </Tooltip>
          ),
          accessor: 'organizationName',
          className: 'cell-center',
          disableGlobalFilter: true,
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;
            return <Typography variant="subtitle1">{!_.isEmpty(values.organizationName) ? values.organizationName : '-'}</Typography>;
          }
        },
        {
          id: 'weather',
          title: 'Weather',
          Header: () => (
            <Tooltip arrow title="Outside Weather">
              <div>Weather</div>
            </Tooltip>
          ),
          className: 'cell-center',
          accessor: 'weather',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;

            const [t, h] = [Number(values.outsideTemperature), Number(values.outsideHumidity)];

            const temp = Number.isFinite(t) ? `${roundToOneDecimal(t)}°F` : '-';
            const rh = Number.isFinite(h) ? `${roundToOneDecimal(h)}% RH` : '-';

            return (
              <Stack direction="column" spacing={0.5}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {temp}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {rh}
                </Typography>
              </Stack>
            );
          }
        },
        {
          id: 'siteStatus',
          title: 'Status',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Status">
              <div>Status</div>
            </Tooltip>
          ),
          accessor: 'siteStatus',
          className: 'cell-center',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;

            const commonSx = { width: '100px', cursor: 'default' };
            let chip: React.ReactNode = null;
            if (values.siteStatus === 1) {
              chip = (
                <Chip
                  color="success"
                  label={'ONLINE'}
                  size="medium"
                  sx={commonSx}
                  variant={moment().diff(moment(values.timeStamp), 'minutes') > 30 ? 'outlined' : 'filled'}
                />
              );
            } else if (values.siteStatus === 0) {
              chip = <Chip color="error" label={'OFFLINE'} size="medium" sx={commonSx} variant="filled" />;
            } else if (values.siteStatus === 3) {
              chip = <Chip color="primary" label={'PENDING'} size="medium" sx={commonSx} variant="filled" />;
            } else if (values.siteStatus === 4) {
              chip = <Chip color="warning" label={'INACTIVE'} size="medium" sx={commonSx} variant="outlined" />;
            }

            return chip ? (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0.5}>
                {chip}
              </Stack>
            ) : (
              <Typography variant="subtitle1">-</Typography>
            );
          }
        },
        {
          id: 'offline',
          title: 'Offline',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Offline Units">
              <div>Offline Units</div>
            </Tooltip>
          ),
          accessor: 'offline',
          className: 'cell-center',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;

            return values.offline && values.totalUnits ? (
              <Chip
                color={values.offline === '0' ? 'default' : 'error'}
                label={`${values.offline}/${values.totalUnits}`}
                size="small"
                sx={{ width: '60px' }}
                variant="filled"
              />
            ) : values.offline === '0' ? (
              '0'
            ) : (
              '-'
            );
          }
        },
        {
          id: 'greater5',
          title: 'Critical',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Greater Than 5">
              <div>{'Critical'}</div>
            </Tooltip>
          ),
          accessor: 'greater5',
          className: 'cell-center',
          Cell: ({ value }: { value: number; row: Row }) => {
            return value ? (
              <Chip
                color={value == 0 ? 'default' : 'error'}
                label={<Typography variant="subtitle1">{value}</Typography>}
                size="small"
                sx={{ width: '30px' }}
                variant="filled"
              />
            ) : value === 0 ? (
              '0'
            ) : (
              '-'
            );
          }
        },
        {
          id: 'greater2',
          title: 'Warning',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Greater Than 2">
              <div>{'Warning'}</div>
            </Tooltip>
          ),
          accessor: 'greater2',
          className: 'cell-center',
          Cell: ({ value }: { value: number }) => {
            return typeof value === 'string' ? (
              <Chip
                style={value == '0' ? { backgroundColor: 'default' } : { backgroundColor: '#FF8c00' }}
                label={<Typography variant="subtitle1">{value}</Typography>}
                size="small"
                sx={{ width: '30px' }}
                variant="filled"
              />
            ) : (
              '-'
            );
          }
        },
        {
          id: 'HumidityGreater65',
          title: 'Humidity',
          disableSortBy: true,
          Header: () => (
            <Tooltip arrow title="Humidity Greater Than 65">
              <div>{'Humidity'}</div>
            </Tooltip>
          ),
          accessor: 'HumidityGreater65',
          className: 'cell-center',
          Cell: ({ value }: { value: number }) => {
            return typeof value === 'number' ? (
              <Chip
                style={value === 0 ? { backgroundColor: 'default' } : { backgroundColor: '#77C3EC' }}
                label={<Typography variant="subtitle1">{value}</Typography>}
                size="small"
                sx={{ width: '30px' }}
                variant="filled"
              />
            ) : (
              '-'
            );
          }
        }
      ],
    [theme]
  );

  const renderRowSubComponent = useCallback(
    ({ row }: { row: Row<{}> }) => {
      const rowIndex = Number(row.id);
      const siteData = data?.data && Array.isArray(data.data) && data.data[rowIndex] ? data.data[rowIndex] : null;
      return siteData ? <SiteView data={siteData as Site} /> : null;
    },
    [data?.data]
  );

  return (
    <CustomCan a={Subjects.SITE} I={Actions.read} isForbidden={true}>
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
                isDataLoading={loadingSites}
                isRefetching={isRefetching}
                isStale={isStale}
                loading={loading}
                renderRowSubComponent={renderRowSubComponent}
                rows={data?.meta?.total || 0}
                perPage={filters.perPage ?? 10}
                setSortByToProps={() => {}}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                isDataLoading={loadingSites}
                isRefetching={isRefetching}
                isStale={isStale}
                loading={loading}
                renderRowSubComponent={renderRowSubComponent}
                rows={0}
                perPage={filters.perPage ?? 10}
                setSortByToProps={() => {}}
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

                    updateFilters({ pageNumber: 1 });
                  }}
                  totalItems={data?.meta?.total as number}
                />
              </Grid>
            </TableRow>
          </Stack>
        </Grid>
      </MainCard>
    </CustomCan>
  );
};

export default SitesOverview;
