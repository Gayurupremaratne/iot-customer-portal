'use client';

import React, { FC, useEffect, useMemo, useState } from 'react';
import { Stack, Grid, styled, useTheme, Typography, TableRow, useMediaQuery, Chip } from '@mui/material';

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
import { ActiveServiceRequest, ActiveSRsQueryDTO } from 'types/cmms-analytics';
import { useGetActiveSRs } from 'hooks/cmms-analytics/cmms-analytics';
import { getStatusColorString } from 'utils/statusColor';
import { formatToStartOfMinuteUTC } from '../timeFormatter';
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

interface Props {
  columns: Column[];
  data: ActiveServiceRequest[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  setSortByToProps: (index: string) => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({ columns, data, perPage, isDataLoading, setSortByToProps }: Props) {
  const theme = useTheme();
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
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
            <Typography variant="h5">Active Service Requests</Typography>
          </div>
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
            handleOnRowClick={(e) => {
              window.location.href = `/${e.host_name}/service-request/${e.id}`;
            }}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const ActiveSRs = () => {
  const theme = useTheme();
  const [perPage, setPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const timeout = 5000;
  const { filters } = useTableFilters('analytics');

  const activeSRParams: ActiveSRsQueryDTO = {
    end_date: formatToStartOfMinuteUTC(filters.endDate),
    start_date: formatToStartOfMinuteUTC(filters.startDate),
    host_name: filters.site,
    organizationId: filters.organization,
    page: currentPage,
    perPage: perPage,
    priority: '',
    sort_by: sortBy,
    createdBy: filters.createdBy
  };

  const { isLoading: isDataLoading, data: activeSRData, refetch: activeSRRefetch, isFetching } = useGetActiveSRs(activeSRParams);

  useEffect(() => {
    activeSRRefetch();
  }, [sortBy, perPage, currentPage, filters.startDate, filters.endDate, filters.site, filters.organization, filters.createdBy]);

  const handleClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, timeout);
  };

  const columns = React.useMemo(
    () => [
      {
        Header: 'SR. No',
        accessor: 'srId',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ActiveServiceRequest;
          return (
            <Stack alignItems="left" direction="row" spacing={1}>
              <Typography variant="subtitle1">{values.srId || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'SR Title',
        accessor: 'title',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ActiveServiceRequest;
          return (
            <Stack alignItems="left" direction="column" spacing={1}>
              <Typography variant="subtitle1">{values.title || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Site Name',
        accessor: 'host_name',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ActiveServiceRequest;
          return (
            <Stack alignItems="left" direction="column" spacing={1}>
              <Typography variant="subtitle1">{values.host_name || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Status',
        accessor: 'status',
        disableSortBy: false,
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Chip
                label={values.status}
                sx={{
                  ml: 1,
                  color: getStatusColorString(values.status),
                  borderColor: getStatusColorString(values.status)
                }}
                variant="outlined"
              />
            </Stack>
          );
        }
      },
      {
        Header: 'Time Open',
        accessor: 'createdAt',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ActiveServiceRequest;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{values.createdAt ? moment(values.createdAt).fromNow() : '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Created By',
        accessor: 'createdBy',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ActiveServiceRequest;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{values.createdByName ? values.createdByName : '-'}</Typography>
            </Stack>
          );
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.SERVICE_REQUEST} I={Actions.read} isForbidden={true}>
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
            {activeSRData?.data ? (
              <TableComponent
                columns={columns as Column[]}
                data={activeSRData.data}
                isDataLoading={isDataLoading || isFetching}
                handleClick={handleClick}
                rows={10}
                perPage={perPage}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                loading={loading}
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
                loading={loading}
                handleClick={handleClick}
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
                  rows={activeSRData?.meta?.total as number}
                  setPageSize={(e) => {
                    setPerPage(e);
                  }}
                  totalItems={activeSRData?.meta?.total as number}
                />
              </Grid>
            </TableRow>
          </Stack>
        </Grid>
      </MainCard>
    </CustomCan>
  );
};

export default ActiveSRs;
