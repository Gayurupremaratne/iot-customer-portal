'use client';

import { MainCard } from '@components/MainCard';
import { CardContent, CircularProgress, Grid, Stack, styled, TableRow, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import { Column, Row, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable } from 'react-table';
import { GlobalFilter } from 'utils/react-table';
import ScrollX from '@components/ScrollX';
import ReactTable from '@components/ReactTable';
import { useEffect, useRef, useState } from 'react';
import { AccessLog, AccessLogParams, SiteLogParams } from 'types/access-log';
import { useGetAccessLogs, useGetSiteVisitLogs } from 'hooks/access-log/access-log';
import moment from 'moment-timezone';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import React from 'react';
import { StyledGridOverlay, TablePagination } from '@components/third-party/ReactTable';
import { DocumentDownload } from 'iconsax-react';
import { useDownloadSiteVisitLogsReport } from 'hooks/report/report';
import SimpleBar from '@components/third-party/SimpleBar';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import { formatTotalTime } from 'utils/converter';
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
  data: AccessLog[];
  rows: number;
  perPage: number;
  isDataLoading: boolean;
  setSearchToProps: (index: string) => void;
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  setStartDateToProps: (index: Date | null) => void;
  setEndDatetoProps: (index: Date | null) => void;
  handleOnRowClick: (index: AccessLog) => void;
}

function TableComponent({
  columns,
  data,
  perPage,
  isDataLoading,
  setSortByToProps,
  setSearchToProps,
  setStartDateToProps,
  setEndDatetoProps,
  handleOnRowClick
}: Props) {
  const theme = useTheme();
  const now = moment().endOf('day');
  const dayBefore = now.clone().subtract(6, 'days');
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.format('MM/DD/YYYY HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(new Date(now.format('MM/DD/YYYY HH:mm:ss')));
  const [error, setError] = useState<string | null>(null);
  const downloadReport = useDownloadSiteVisitLogsReport();

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setPageSize,
    visibleColumns,
    preGlobalFilteredRows,
    page,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      initialState: {
        pageSize: 10,
        hiddenColumns: ['userId']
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
    if (perPage && perPage > 0) {
      setPageSize(perPage);
    }
  }, [perPage]);

  const handleStartDateChange = (newDate: Date | null) => {
    setStartDate(newDate);
    setStartDateToProps(newDate);
    setError(null);
  };

  const handleEndDateChange = (newDate: Date | null) => {
    if (startDate && newDate && newDate < startDate) {
      setEndDate(new Date(now.format('MM/DD/YYYY HH:mm:ss')));
      setError('End date must be after the start date');
    } else {
      setEndDate(newDate);
      setEndDatetoProps(newDate);
      setError(null);
    }
  };

  const params = {
    search: search,
    startDate: moment(startDate).toISOString(),
    endDate: moment(endDate).toISOString()
  };

  const handleDownload = async () => {
    try {
      await downloadReport.mutateAsync({ payload: params });
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          spacing={2}
          sx={{ p: 3, pb: 0 }}
          justifyContent="space-between"
        >
          <GlobalFilter
            fullWidth
            globalFilter={search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
            placeholder="Search by user"
          />

          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={2}>
            {' '}
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker value={startDate} onChange={handleStartDateChange} slotProps={{ textField: { placeholder: 'From' } }} />
            </LocalizationProvider>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                minDateTime={startDate ?? new Date()}
                value={endDate}
                onChange={handleEndDateChange}
                slotProps={{ textField: { placeholder: 'To' } }}
              />
            </LocalizationProvider>
            {error && <p style={{ color: 'red' }}>{error}</p>}
          </Stack>
          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={1.5}>
            <Tooltip title="Download report">
              <DocumentDownload size={28} style={{ color: 'gray', marginTop: 4, cursor: 'pointer' }} onClick={handleDownload} />
            </Tooltip>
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
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={setSortByToProps}
            prepareRow={prepareRow}
            frontendSort={false}
            handleOnRowClick={handleOnRowClick}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const SiteVisitLogPage = () => {
  const theme = useTheme();
  const now = moment().endOf('day');
  const dayBefore = now.clone().subtract(6, 'days');
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.format('MM/DD/YYYY HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(new Date(now.format('MM/DD/YYYY HH:mm:ss')));
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [search, setSearch] = useState<string | null>(null);
  const [siteLogs, setSiteLogs] = useState<any[]>([]);
  const prevSearchRef = useRef<string | null>(null);
  const prevStartDateRef = useRef<Date | null>(null);
  const prevEndDateRef = useRef<Date | null>(null);

  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  const params: AccessLogParams = {
    startDate: moment(startDate).toISOString(),
    endDate: moment(endDate).toISOString(),
    perPage: perPage,
    pageNumber: currentPage,
    search: search,
    sortBy: sortBy
  };

  const {
    isLoading: isAccessLogsLoading,
    data: accessLogData,
    refetch: refetchAccessLogs,
    isFetching: isAccessLogsFetching,
    isStale: isAccessLogsStale
  } = useGetAccessLogs(params);

  const [record, setRecord] = useState<AccessLog | undefined>(undefined);

  const utcTimeNow = moment(new Date()).format('MM-DD-YYYY HH:mm:ss');
  const siteLogParams: SiteLogParams = {
    startDate: record?.firstLogin.toString() ?? utcTimeNow,
    endDate: record?.lastLogin.toString() ?? utcTimeNow,
    userId: record?.userId ?? ''
  };

  const { isLoading: isSiteLogsLoading, data: siteLogData, isFetching: isSiteLogsFetching } = useGetSiteVisitLogs(siteLogParams);

  useEffect(() => {
    if (siteLogData && siteLogData.length > 0) {
      setSiteLogs(siteLogData);
    } else {
      setSiteLogs([]);
    }
  }, [siteLogData]);

  useEffect(() => {
    if (prevSearchRef.current && search !== prevSearchRef.current) {
      setCurrentPage(1);
    }
    if (prevStartDateRef.current && startDate !== prevStartDateRef.current) {
      setCurrentPage(1);
    }
    if (prevEndDateRef.current && endDate !== prevEndDateRef.current) {
      setCurrentPage(1);
    }
    refetchAccessLogs();
    prevSearchRef.current = search;
    prevStartDateRef.current = startDate;
    prevEndDateRef.current = endDate;
  }, [sortBy, search, perPage, endDate, startDate]);

  useEffect(() => {
    refetchAccessLogs();
  }, [currentPage]);

  useEffect(() => {
    if (accessLogData && accessLogData?.data && accessLogData?.data?.length > 0) {
      setRecord(accessLogData?.data[0]);
    }
  }, [accessLogData]);

  const handleSiteLogSearch = async (search: string) => {
    if (siteLogData) {
      const filteredLogs = siteLogData.filter((site) => site.hostName.toLowerCase().includes(search?.toLowerCase()));

      setSiteLogs(search ? filteredLogs : siteLogData);
    }
  };

  const columns = React.useMemo(
    () => [
      {
        id: 'userId',
        Header: 'id',
        accessor: 'userId'
      },
      {
        id: 'userName',
        Header: 'Name',
        accessor: 'userName',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as AccessLog;

          return (
            <Stack width={'150px'}>
              <Typography variant="subtitle1">{values.userName}</Typography>
            </Stack>
          );
        }
      },
      {
        id: 'firstLogin',
        Header: 'First Login',
        accessor: 'firstLogin',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as AccessLog;
          const firstLogin = formatDateTime(values.firstLogin, 'datetime');

          return <Typography variant="subtitle1">{firstLogin}</Typography>;
        }
      },
      {
        id: 'lastLogin',
        Header: 'Last Login',
        accessor: 'lastLogin',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as AccessLog;
          const lastLogin = formatDateTime(values.lastLogin, 'datetime');

          return <Typography variant="subtitle1">{lastLogin}</Typography>;
        }
      },
      {
        id: 'siteVisits',
        Header: 'No. of Site Visits',
        accessor: 'siteVisits',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as AccessLog;

          return <Typography variant="subtitle1">{values?.siteVisits}</Typography>;
        }
      },
      {
        id: 'totalMinutes',
        Header: 'Total Duration',
        accessor: 'totalMinutes',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as AccessLog;

          return <Typography variant="subtitle1">{formatTotalTime(values?.totalMinutes)}</Typography>;
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.SITE_ACTIVITY_REPORT} I={Actions.read} isForbidden={true}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={9}>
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
                {accessLogData?.data ? (
                  <TableComponent
                    columns={columns as Column[]}
                    data={accessLogData?.data}
                    perPage={perPage}
                    isDataLoading={isAccessLogsLoading || (isAccessLogsFetching && !isAccessLogsStale)}
                    rows={accessLogData?.meta.total}
                    setPerPageToProps={(e) => setPerPage(e)}
                    setStartDateToProps={(e) => setStartDate(e)}
                    setEndDatetoProps={(e) => setEndDate(e)}
                    setSearchToProps={(e) => setSearch(e)}
                    setSortByToProps={(e) => {
                      setSortBy(e);
                    }}
                    handleOnRowClick={(e) => {
                      setRecord(e);
                    }}
                  />
                ) : (
                  <TableComponent
                    columns={columns as Column[]}
                    data={[]}
                    perPage={0}
                    isDataLoading={isAccessLogsLoading}
                    rows={0}
                    setSearchToProps={() => {}}
                    setSortByToProps={(e) => {
                      setSortBy(e);
                    }}
                    setPerPageToProps={(e) => setPerPage(e)}
                    setStartDateToProps={(e) => setStartDate(e)}
                    setEndDatetoProps={(e) => setEndDate(e)}
                    handleOnRowClick={() => {}}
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
                      pageIndex={currentPage - 1}
                      pageSize={perPage}
                      rows={accessLogData?.meta?.total as number}
                      setPageSize={(e) => {
                        setPerPage(e);
                      }}
                      totalItems={accessLogData?.meta?.total as number}
                    />
                  </Grid>
                </TableRow>
              </Stack>
            </Grid>
          </MainCard>
        </Grid>

        <Grid item xs={12} md={3}>
          <MainCard title={<Typography variant="h5">Site Visits</Typography>} content={false}>
            <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} justifyContent="center" padding={2}>
                <GlobalFilter
                  globalFilter={search ?? ''}
                  preGlobalFilteredRows={[]}
                  setGlobalFilter={(e) => {
                    handleSiteLogSearch(e);
                  }}
                  placeholder="Search by site"
                />
              </Stack>
              <SimpleBar sx={{ height: 420 }}>
                <CardContent>
                  <Grid container spacing={3} alignItems="center">
                    {siteLogs?.length > 0 ? (
                      siteLogs?.map((siteLog, index) => (
                        <Grid key={index} item xs={12}>
                          <Grid container spacing={2}>
                            <Grid item xs zeroMinWidth>
                              <Typography align="left" variant="subtitle1">
                                {siteLog.hostName}
                              </Typography>
                              <Grid container spacing={2}>
                                <Grid item xs zeroMinWidth>
                                  <Typography align="left" color="text.secondary">
                                    {formatDateTime(siteLog.timeStamp, 'datetime')}
                                  </Typography>
                                </Grid>
                              </Grid>
                            </Grid>
                          </Grid>
                        </Grid>
                      ))
                    ) : isSiteLogsFetching || isSiteLogsLoading ? (
                      <Grid item xs={12}>
                        <StyledGridOverlay
                          spacing={1}
                          sx={{ justifyContent: 'center', alignItems: 'center', display: 'flex', height: '100%' }}
                        >
                          <CircularProgress color="secondary" />
                        </StyledGridOverlay>
                      </Grid>
                    ) : (
                      <Grid item xs={12}>
                        <Typography align="center" variant="subtitle1">
                          No site visits
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </SimpleBar>
            </Stack>
          </MainCard>
        </Grid>
      </Grid>
    </CustomCan>
  );
};

export default SiteVisitLogPage;
