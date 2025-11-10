'use client';

import React, { FC, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Typography,
  useMediaQuery,
  styled,
  useTheme,
  Select,
  SelectChangeEvent,
  MenuItem,
  ListItemText,
  Snackbar,
  Alert,
  TableRow,
  Grid,
  Tooltip
} from '@mui/material';
import { Column, useExpanded, useFilters, useGlobalFilter, useSortBy, useTable, Row } from 'react-table';
import ReactTable from '@components/ReactTable';
import SiteView from 'sections/site/SiteView';
import { Site } from 'types/site';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { DropDownProps } from 'types/common';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import { useParams } from 'next/navigation';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { UserActivity } from 'types/user-activity';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import moment from 'moment-timezone';
import { useGetSiteByHostName } from 'hooks/site/site';
import {
  useGetFilteredActivityLogs,
  useGetUnitListByHostName,
  useGetUserListByHostName
} from 'hooks/user-activity-report/user-activity-report';
import { TablePagination } from '@components/third-party';
import { useDownloadUserActivity } from 'hooks/report/report';
import { DocumentDownload } from 'iconsax-react';
import _ from 'lodash';

const TableWrapper = styled('div')(() => ({
  '.header': { position: 'sticky', zIndex: 1, width: 'fit-content' },
  '& th[data-sticky-td]': { position: 'sticky', zIndex: '5 !important' }
}));

const TableComponent: FC<{
  siteData?: Site;
  columns: Column[];
  data: UserActivity[];
  isDataLoading: boolean;
  renderRowSubComponent: FC<any>;
  setSortByToProps: (field: string) => void;
}> = ({ columns, data, isDataLoading, renderRowSubComponent, setSortByToProps }) => {
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const defaultColumn = useMemo(() => ({ minWidth: 400, width: 900, maxWidth: 1000 }), []);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    rows,
    visibleColumns,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      defaultColumn,
      initialState: {
        hiddenColumns: ['_id']
      }
    },
    useGlobalFilter,
    useFilters,
    useSortBy,
    useExpanded
  );

  return (
    <ScrollX sx={{ flex: 1 }}>
      <ReactTable
        headerGroups={headerGroups}
        isDataLoading={isDataLoading}
        data={data}
        page={rows}
        visibleColumns={visibleColumns}
        renderRowSubComponent={renderRowSubComponent}
        expanded={expanded}
        getTableProps={getTableProps}
        getTableBodyProps={getTableBodyProps}
        prepareRow={prepareRow}
        frontendSort={false}
        setSortByToProps={setSortByToProps}
      />
    </ScrollX>
  );
};

const UserActivityReportView = () => {
  const theme = useTheme();
  const { id: hostName } = useParams();
  const { data: siteData } = useGetSiteByHostName(hostName as string);
  const timeZone = siteData?.serverTimezone || 'America/New_York';
  const now = moment().tz(timeZone);
  const dayBefore = now.clone().subtract(7, 'days');

  const [unit, setUnit] = useState<string | null>(null);
  const [user, setUser] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(dayBefore.toDate());
  const [endDate, setEndDate] = useState<Date | null>(now.toDate());
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const { data: unitList } = useGetUnitListByHostName(hostName as string);
  const { data: userList } = useGetUserListByHostName(hostName as string);
  const downloadReport = useDownloadUserActivity();

  const params = {
    hostName: hostName as string,
    username: user || undefined,
    unitNumber: unit ? Number(unit) : null,
    startDate: moment(startDate).utc().toISOString(),
    endDate: moment(endDate).utc().toISOString(),
    pageNumber,
    perPage,
    sortBy,
    sortOrder
  };

  const { data: rawLogs, isLoading: loadingLogs, refetch } = useGetFilteredActivityLogs(params);

  useEffect(() => {
    if (hostName) {
      refetch();
    }
  }, [unit, user, startDate, endDate, hostName, pageNumber, perPage, sortBy, sortOrder, refetch]);

  const logs: UserActivity[] = Array.isArray(rawLogs) ? rawLogs : Array.isArray((rawLogs as any)?.data) ? (rawLogs as any).data : [];

  const meta = (rawLogs as any)?.meta ?? {};
  const currentPage = meta.currentPage ?? pageNumber;

  const getUnits = (): DropDownProps[] => unitList?.data?.map((u: string) => ({ value: u, label: u })) ?? [];
  const getUsers = (): DropDownProps[] => userList?.data?.map((u: string) => ({ value: u, label: u })) ?? [];

  const handleSort = (columnId: string) => {
    if (columnId.startsWith('-')) {
      setSortBy(columnId.substring(1));
      setSortOrder('desc');
    } else {
      setSortBy(columnId);
      setSortOrder('asc');
    }
    setPageNumber(1);
  };

  const handlePageChange = (newPage: number) => {
    setPageNumber(newPage + 1);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPerPage(newPageSize);
    setPageNumber(1);
  };

  const handleDownload = async () => {
    try {
      await downloadReport.mutateAsync({
        payload: _.omit(params, 'hostName', 'pageNumber', 'perPage', 'sortBy', 'sortOrder'),
        hostName: hostName as string
      });
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const columns = useMemo<Column[]>(
    () => [
      {
        Header: 'Date Time',
        accessor: 'createdAt',
        Cell: ({ row }: { row: Row }) => {
          const utcMoment = moment.utc(row.values.createdAt);
          const localStr = utcMoment.tz(timeZone);
          return <Typography variant="subtitle1">{formatDateTime(localStr.toDate(), 'datetime')}</Typography>;
        }
      },
      {
        Header: 'User',
        accessor: 'username',
        Cell: ({ row }) => {
          const raw = row.values.username;
          const text = typeof raw === 'string' && raw.length ? capitalizeFirstLetter(raw) : '—';
          return <Typography variant="subtitle1">{text}</Typography>;
        }
      },
      {
        Header: 'Unit ID',
        accessor: 'unitNumber',
        Cell: ({ row }: { row: Row }) => <Typography>{row.values.unitNumber ?? '—'}</Typography>
      },
      {
        Header: 'Activity',
        accessor: 'actionDescription',
        Cell: ({ row }: { row: Row }) => <Typography>{row.values.actionDescription ?? '—'}</Typography>
      }
    ],
    [timeZone]
  );

  const renderRowSubComponent = useCallback(() => <SiteView data={{} as Site} />, []);

  return (
    <CustomCan a={Subjects.REPORT_USER_ACTIVITY} I={Actions.read}>
      <MainCard border content={false} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Snackbar open anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
          <Alert severity="info" sx={{ width: '100%' }}>
            Reports are shown in timezone: {siteData?.serverTimezone}
          </Alert>
        </Snackbar>

        {/* Filters */}
        <Stack spacing={2} sx={{ p: 3 }}>
          <Stack
            direction={useMediaQuery(theme.breakpoints.down('sm')) ? 'column' : 'row'}
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack direction={useMediaQuery(theme.breakpoints.down('sm')) ? 'column' : 'row'} spacing={2}>
              <Select
                displayEmpty
                value={user || ''}
                onChange={(e: SelectChangeEvent) => {
                  setUser(e.target.value === '' ? null : e.target.value);
                }}
                renderValue={(v) => (v ? capitalizeFirstLetter(v as string) : <Typography>All Users</Typography>)}
              >
                <MenuItem value="">
                  <Typography>All Users</Typography>
                </MenuItem>
                {getUsers().map((u) => (
                  <MenuItem key={u.value} value={u.value}>
                    <ListItemText primary={u.label} />
                  </MenuItem>
                ))}
              </Select>

              <Select
                displayEmpty
                value={unit || ''}
                onChange={(e: SelectChangeEvent) => {
                  setUnit(e.target.value === '' ? null : e.target.value);
                }}
                renderValue={(v) => (v ? capitalizeFirstLetter(String(v)) : <Typography>All Units</Typography>)}
              >
                <MenuItem value="">
                  <Typography>All Units</Typography>
                </MenuItem>
                {getUnits().map((u) => (
                  <MenuItem key={u.value} value={u.value}>
                    <ListItemText primary={u.label} />
                  </MenuItem>
                ))}
              </Select>

              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  label="From"
                  value={startDate}
                  onChange={(d) => {
                    if (d) {
                      setPageNumber(1);
                      setStartDate(d);
                    }
                  }}
                />
              </LocalizationProvider>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  label="To"
                  minDateTime={startDate || undefined}
                  value={endDate}
                  onChange={(d) => {
                    if (d) {
                      setPageNumber(1);
                      setEndDate(d);
                    }
                  }}
                />
              </LocalizationProvider>
            </Stack>
            <Tooltip title="Download report">
              <DocumentDownload size={28} style={{ color: 'gray', cursor: 'pointer' }} onClick={handleDownload} />
            </Tooltip>
          </Stack>
        </Stack>

        {/* Table */}
        <TableWrapper sx={{ flex: 1 }}>
          <TableComponent
            siteData={siteData}
            columns={columns}
            data={logs}
            isDataLoading={loadingLogs}
            renderRowSubComponent={renderRowSubComponent}
            setSortByToProps={handleSort}
          />
        </TableWrapper>

        {/* Pagination Controls */}
        <Stack sx={{ mt: 'auto' }}>
          <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' } }}>
            <Grid sx={{ p: 4, py: 3 }}>
              <TablePagination
                gotoPage={handlePageChange}
                rows={meta.total}
                setPageSize={handlePageSizeChange}
                pageIndex={currentPage - 1}
                pageSize={perPage}
                totalItems={meta.total}
              />
            </Grid>
          </TableRow>
        </Stack>
      </MainCard>
    </CustomCan>
  );
};

export default UserActivityReportView;
