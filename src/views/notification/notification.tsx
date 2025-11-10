'use client';

import React, { FC, useEffect, useMemo, useState } from 'react';
import { Stack, Grid, useMediaQuery, styled, useTheme, Typography, TableRow, Autocomplete, TextField, Chip } from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { DropDownProps } from 'types/common';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import moment from 'moment-timezone';
import { DateTimePicker } from '@mui/x-date-pickers';
import { useGetTechniciansFromRole } from 'hooks/service-request/service-request';
import { User } from 'types/auth';
import { capitalizeEachWord, convertSnakeToWords, formatDateTime } from 'utils/formatter';
import { getNotificationStatusTextColorString } from 'utils/statusColor';
import { Notification, NotificationParams } from 'types/notification';
import { useGetNotifications } from 'hooks/notifications/notifibation';
import { MessageText1, Sms } from 'iconsax-react';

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
  data: Notification[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  setUsertoProps: (index: string | undefined) => void;
  setStatustoProps: (index: string | undefined) => void;
  setTypetoProps: (index: string | undefined) => void;
  setStartDateToProps: (index: Date | null) => void;
  setEndDatetoProps: (index: Date | null) => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({
  columns,
  data,
  perPage,
  isDataLoading,
  setSortByToProps,
  setUsertoProps,
  setStatustoProps,
  setTypetoProps,
  setStartDateToProps,
  setEndDatetoProps
}: Props) {
  const theme = useTheme();
  const now = moment();
  const endOfToday = now.clone().endOf('day');
  const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day');
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [startDate, setStartDate] = useState<Date | null>(new Date(startOfDayBefore.format('YYYY-MM-DD HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(new Date(endOfToday.format('YYYY-MM-DD HH:mm:ss')));
  const [preSelectedUser, setPreSelectedUser] = useState<DropDownProps>();
  // const { user } = useAuthStore.getState();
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
  const statusOptions: DropDownProps[] = [
    { value: 'CREATED', label: 'CREATED' },
    { value: 'ACKNOWLEDGED', label: 'ACKNOWLEDGED' },
    { value: 'SCHEDULED', label: 'SCHEDULED' },
    { value: 'TRASNFORMED', label: 'TRASNFORMED' },
    { value: 'QUEUED', label: 'QUEUED' },
    { value: 'FAILED', label: 'FAILED' },
    { value: 'DELIVERED', label: 'DELIVERED' }
  ];
  const NotificationTypeOptions: DropDownProps[] = [
    { value: 'EMAIL', label: 'EMAIL' },
    { value: 'SMS', label: 'SMS' }
  ];

  useEffect(() => {
    setPageSize(perPage);
  }, [perPage]);

  const { isLoading: loadingUsers, data: userDataList } = useGetTechniciansFromRole('all');

  const getUsers = () => {
    if (userDataList && userDataList.length > 0) {
      const users = userDataList.map((data: User) => {
        return {
          value: data.email,
          label: data.firstName + ' ' + data.lastName
        };
      });

      users.sort((a, b) => a.label.localeCompare(b.label));

      return users as DropDownProps[];
    }
    return [];
  };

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
          <Stack direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  sx={{ width: '200px', height: '47px' }}
                  value={startDate}
                  onChange={(newValue) => {
                    setStartDate(newValue);
                    setStartDateToProps(newValue);
                  }}
                  slotProps={{ textField: { placeholder: 'From' } }}
                />
              </LocalizationProvider>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  sx={{ width: '200px', height: '47px' }}
                  value={endDate}
                  onChange={(newValue) => {
                    setEndDate(newValue);
                    setEndDatetoProps(newValue);
                  }}
                  minDate={startDate}
                  slotProps={{ textField: { placeholder: 'To' } }}
                />
              </LocalizationProvider>
              <Autocomplete
                fullWidth
                id="status"
                options={statusOptions}
                sx={{
                  width: '160px',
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
                  setStatustoProps(newValue?.value as string);
                }}
                renderInput={(params) => <TextField {...params} placeholder="Status" />}
              />
              <Autocomplete
                fullWidth
                id="user"
                value={preSelectedUser || null}
                options={getUsers()}
                getOptionLabel={(option) => option.label || ''}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                sx={{
                  width: '180px',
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
                  setUsertoProps(newValue?.value as string);
                  setPreSelectedUser(newValue as DropDownProps);
                }}
                renderInput={(params) => <TextField {...params} placeholder="Recipient" />}
              />
              <Autocomplete
                fullWidth
                id="notificationType"
                options={NotificationTypeOptions}
                sx={{
                  width: '160px',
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
                  setTypetoProps(newValue?.value as string);
                }}
                renderInput={(params) => <TextField {...params} placeholder="Notification Type" />}
              />
            </Stack>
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
            isDataLoading={isDataLoading || loadingUsers}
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

const Notifications = () => {
  const theme = useTheme();
  // const mode = theme.palette.mode;
  const now = moment();
  const endOfToday = now.clone().endOf('day');
  const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day');
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [recipient, setRecipient] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [notificationType, setNotificationType] = useState<string>();
  const [startDate, setStartDate] = useState<Date | null>(startOfDayBefore.toDate());
  const [endDate, setEndDate] = useState<Date | null>(endOfToday.toDate());
  // const { user } = useAuthStore.getState();

  const srParams: NotificationParams = {
    pageNumber: currentPage,
    perPage: perPage,
    fromDate: startDate ? new Date(startDate).toISOString() : '',
    toDate: endDate ? new Date(endDate).toISOString() : '',
    recipient: recipient,
    status: status,
    type: notificationType,
    notificationId: '',
    sortBy: sortBy
  };

  const { isLoading: loadingSRs, data: data, refetch: SRRefetch, isFetching } = useGetNotifications(srParams);

  useEffect(() => {
    SRRefetch();
  }, [sortBy, perPage, currentPage, status, startDate, endDate, recipient]);

  const handleClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 5000);
  };

  const columns = React.useMemo(
    () => [
      {
        Header: 'Notification ID',
        accessor: 'notification_id',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Notification;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.notification_id ? <Typography variant="subtitle1">{values.notification_id}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Transaction ID',
        accessor: 'transaction_id',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.transaction_id ? <Typography variant="subtitle1">{values.transaction_id}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Recipient',
        accessor: 'recipient',
        disableSortBy: false,
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Notification;
          return (
            <Typography variant="subtitle1">
              {values.recipient.name ? <Typography variant="subtitle1">{values.recipient.name}</Typography> : '-'}
            </Typography>
          );
        }
      },
      {
        Header: 'Channel',
        accessor: 'channel',
        disableSortBy: true,
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Notification;
          const { email, phoneNumber } = values.recipient;

          return <Typography variant="subtitle1">{email ? email : phoneNumber ? phoneNumber : '-'}</Typography>;
        }
      },
      {
        Header: 'Created Time',
        accessor: 'createdAt',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.createdAt ? <Typography variant="subtitle1">{formatDateTime(values.createdAt, 'datetime')}</Typography> : '-'}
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
                  // backgroundColor: getStatusColorString(values.status),
                  color: getNotificationStatusTextColorString(values.status),
                  borderColor: getNotificationStatusTextColorString(values.status)
                }}
                variant="outlined"
              />
            </Stack>
          );
        }
      },
      {
        Header: 'Template',
        accessor: 'template_name',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.template_name ? (
                <Typography variant="subtitle1">{capitalizeEachWord(convertSnakeToWords(values.template_name))}</Typography>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Priority',
        accessor: 'priority',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { priority } = row.original as Notification;

          const getPriorityLabel = (priority: number) => {
            if (priority >= 1 && priority <= 3) {
              return 'Low';
            }
            if (priority >= 4 && priority <= 7) {
              return 'Medium';
            }
            if (priority >= 8 && priority <= 10) {
              return 'High';
            }
            return '-';
          };

          return (
            <Stack alignItems="center" direction="row" spacing={1}>
              <Typography variant="subtitle1">{getPriorityLabel(priority)}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Source',
        accessor: 'source',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.source ? <Typography variant="subtitle1">{values.source}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Type',
        accessor: 'notification_type',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { notification_type } = row.original as Notification;

          return (
            <Stack alignItems="center" direction="row" spacing={1}>
              {notification_type === 'EMAIL' ? (
                <>
                  <Sms />
                  <Typography variant="subtitle1">Email</Typography>
                </>
              ) : notification_type === 'SMS' ? (
                <>
                  <MessageText1 />
                  <Typography variant="subtitle1">SMS</Typography>
                </>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.NOTIFICATION} I={Actions.read} isForbidden={true}>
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
                columns={columns as Column[]}
                data={data.data}
                handleClick={handleClick}
                isDataLoading={loadingSRs || isFetching}
                loading={loading}
                rows={10}
                perPage={perPage}
                setPerPageToProps={(e) => setPerPage(e)}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                setUsertoProps={(e) => {
                  setRecipient(e);
                  setCurrentPage(1);
                }}
                setStatustoProps={(e) => {
                  setStatus(e);
                  setCurrentPage(1);
                }}
                setTypetoProps={(e) => {
                  setNotificationType(e);
                  setCurrentPage(1);
                }}
                setStartDateToProps={(e) => setStartDate(e)}
                setEndDatetoProps={(e) => setEndDate(e)}
              />
            ) : (
              <TableComponent
                columns={columns as Column[]}
                data={[]}
                handleClick={handleClick}
                isDataLoading={loadingSRs}
                loading={loading}
                perPage={perPage}
                rows={0}
                setPerPageToProps={(e) => setPerPage(e)}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
                setUsertoProps={(e) => {
                  setRecipient(e);
                  setCurrentPage(1);
                }}
                setStatustoProps={(e) => {
                  setStatus(e);
                  setCurrentPage(1);
                }}
                setTypetoProps={(e) => {
                  setNotificationType(e);
                  setCurrentPage(1);
                }}
                setStartDateToProps={(e) => setStartDate(e)}
                setEndDatetoProps={(e) => setEndDate(e)}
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
                  rows={data?.meta?.total as number}
                  setPageSize={(e) => {
                    setPerPage(e);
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

export default Notifications;
