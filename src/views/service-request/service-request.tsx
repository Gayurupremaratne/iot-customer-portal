'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';
import {
  Stack,
  Grid,
  useMediaQuery,
  styled,
  useTheme,
  Typography,
  TableRow,
  Autocomplete,
  TextField,
  Button,
  Chip,
  Tooltip,
  CircularProgress,
  Box
} from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { DropDownProps, FormActions } from 'types/common';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import moment from 'moment-timezone';
import { AddCircle } from 'iconsax-react';
import { useParams } from 'next/navigation';
import { DateTimePicker } from '@mui/x-date-pickers';
import FormModal from '@components/FormModal';
import ServiceRequestForm from 'sections/service-request/ServiceRequestForm';
import { ResponsibleUser, ServiceRequest, ServiceRequestParams } from 'types/service-request';
import { useGetServiceRequests, useResponsibleUsersFromRole } from 'hooks/service-request/service-request';
import { capitalizeEachWord, formatDateTime } from 'utils/formatter';
import { useRouter } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { getStatusColorString } from 'utils/statusColor';
import { ThemeMode } from 'types/config';
import { useGetIncidentByIncidentIdMutation } from 'hooks/incident/incident';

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
  data: ServiceRequest[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  // setUsertoProps: (index: string | undefined) => void;
  setStatustoProps: (index: string | undefined) => void;
  setDispatchtoProps: (index: string | undefined) => void;
  setStartDateToProps: (index: Date | null) => void;
  setEndDatetoProps: (index: Date | null) => void;
  setSRModelToProps: (index: boolean) => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({
  columns,
  data,
  perPage,
  isDataLoading,
  setSortByToProps,
  setStatustoProps,
  setDispatchtoProps,
  setStartDateToProps,
  setEndDatetoProps,
  setSRModelToProps
}: Props) {
  const theme = useTheme();
  const now = moment();
  const router = useRouter();
  const endOfToday = now.clone().endOf('day');
  const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day');
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [startDate, setStartDate] = useState<Date | null>(new Date(startOfDayBefore.format('YYYY-MM-DD HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(new Date(endOfToday.format('YYYY-MM-DD HH:mm:ss')));
  // const [preSelectedUser, setPreSelectedUser] = useState<DropDownProps>();
  const [preSelectedDispatchUser, setPreSelectedDispatchUser] = useState<DropDownProps>();
  const [serviceRequestModal, setServiceRequestModal] = useState<boolean>(false);
  const { user } = useAuthStore.getState();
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
    { value: 'ASSIGNED', label: 'ASSIGNED' },
    { value: 'ACKNOWLEDGED', label: 'ACKNOWLEDGED' },
    { value: 'REJECTED', label: 'REJECTED' },
    { value: 'CHECKED_IN', label: 'CHECKED_IN' },
    { value: 'RESOLVED', label: 'RESOLVED' },
    { value: 'VERIFICATION_PENDING', label: 'VERIFICATION_PENDING' },
    { value: 'VERIFIED', label: 'VERIFIED' },
    { value: 'CHECKED_OUT', label: 'CHECKED_OUT' },
    { value: 'COMPLETED', label: 'COMPLETED' }
  ];

  useEffect(() => {
    setPageSize(perPage);
  }, [perPage]);

  // const { isLoading: loadingUsers, data: userDataList } = useGetTechniciansFromRole('technician');
  const { isLoading: loadingDispatchs, data: dispatchDataList } = useResponsibleUsersFromRole();

  // const getUsers = () => {
  //   if (userDataList && userDataList.length > 0) {
  //     const users = userDataList
  //       .map((data: User) => ({
  //         value: data.id,
  //         label: data.firstName + ' ' + data.lastName
  //       }))
  //       .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));

  //     return users as DropDownProps[];
  //   }
  //   return [];
  // };

  const getDispatchs = () => {
    if (dispatchDataList && dispatchDataList.length > 0) {
      const users = dispatchDataList
        .map((data: ResponsibleUser) => ({
          value: data.id,
          label: capitalizeEachWord(data.name)
        }))
        .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }));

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
          <FormModal loading={false} modalToggler={setServiceRequestModal} open={serviceRequestModal} closeOnBackDropClick={false}>
            <ServiceRequestForm
              action={FormActions.ADD}
              closeModal={(value: any) => {
                setServiceRequestModal(value);
                setSRModelToProps(value);
              }}
            />
          </FormModal>
          <Stack direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
              {/* <Autocomplete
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
                renderInput={(params) => <TextField {...params} placeholder="Technician" />}
              /> */}
              {user?.organization?.masterOrganization &&
                user?.role?.name !== 'engineering-assistant' &&
                user?.role?.name !== 'technician' && (
                  <Autocomplete
                    fullWidth
                    id="dispatch"
                    value={preSelectedDispatchUser || null}
                    options={getDispatchs()}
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
                      setDispatchtoProps(newValue?.value as string);
                      setPreSelectedDispatchUser(newValue as DropDownProps);
                    }}
                    renderInput={(params) => <TextField {...params} placeholder="Responsible User" />}
                  />
                )}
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
            </Stack>
          </Stack>
          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={2}>
            {user?.organization?.masterOrganization && (
              <CustomCan a={Subjects.SERVICE_REQUEST} I={Actions.create} isForbidden={false}>
                <Button
                  color="secondary"
                  onClick={() => {
                    setServiceRequestModal(true);
                  }}
                  size="medium"
                  startIcon={<AddCircle />}
                  variant="contained"
                >
                  Create Service Request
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
            isDataLoading={isDataLoading || loadingDispatchs}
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
              router.push(`/${e.hostName}/service-request/${e.id}`);
            }}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const ServiceRequests = () => {
  const { mutateAsync: getIncident } = useGetIncidentByIncidentIdMutation();
  const params = useParams();
  const { id } = params;
  const theme = useTheme();
  const router = useRouter();
  const mode = theme.palette.mode;
  const now = moment();
  const endOfToday = now.clone().endOf('day');
  const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day');
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  // const [technician, setTechnician] = useState<string>();
  const [status, setStatus] = useState<string>();
  const [dispatch, setDispatch] = useState<string>();
  const [startDate, setStartDate] = useState<Date | null>(startOfDayBefore.toDate());
  const [endDate, setEndDate] = useState<Date | null>(endOfToday.toDate());
  // const [technicianModal, setTechnicianModal] = useState<boolean>(false);
  const [incLoading, setIncLoading] = useState<boolean>(false);
  // const [selectedSR, setSelectedSR] = useState<any>(null);
  // const [serviceRequestModal, setServiceRequestModal] = useState<boolean>(false);

  const srParams: ServiceRequestParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    startDate: startDate ? new Date(startDate).toISOString() : '',
    endDate: endDate ? new Date(endDate).toISOString() : '',
    // technician: technician,
    status: status,
    dispatch: dispatch,
    hostName: id as string
  };

  const { isLoading: loadingSRs, data: data, refetch: SRRefetch, isFetching } = useGetServiceRequests(srParams);

  useEffect(() => {
    SRRefetch();
  }, [sortBy, perPage, currentPage, status, startDate, endDate, dispatch]);

  const handleClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 5000);
  };

  const handleNavigateToIncident = async (hostName: string, incidentId: string) => {
    try {
      setIncLoading(true);
      const { data } = await getIncident(incidentId);
      router.push(`/${hostName}/incident/${data.data.id}`);
    } catch (error) {
      console.error('Error fetching incident:', error);
    } finally {
      setIncLoading(false);
    }
  };

  const columns = React.useMemo(
    () => [
      {
        Header: '',
        accessor: 'incidentId',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ServiceRequest;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              {values.incidentId && (
                <Tooltip
                  componentsProps={{
                    tooltip: {
                      sx: {
                        backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                        opacity: 0.9
                      }
                    }
                  }}
                  title="View Linked Incident"
                >
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={(e: MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      handleNavigateToIncident(values.hostName, values.incidentId);
                    }}
                    sx={{
                      minWidth: 0,
                      px: 1,
                      py: 0.5,
                      fontSize: '0.65rem',
                      lineHeight: 1,
                      textTransform: 'none',
                      borderRadius: 2,
                      cursor: 'pointer'
                    }}
                  >
                    INC
                  </Button>
                </Tooltip>
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'SR. ID',
        accessor: 'srId',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as ServiceRequest;
          return (
            <Typography
              onClick={() => {
                router.push(`/${values.hostName}/service-request/${values.id}`);
              }}
              variant="subtitle1"
            >
              {values.srId ? <Typography variant="subtitle1">{values.srId}</Typography> : '-'}
            </Typography>
          );
        }
      },
      {
        Header: 'Title',
        accessor: 'title',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.title ? <Typography variant="subtitle1">{values.title}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Affected Assets',
        accessor: 'units',
        disableSortBy: false,
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.units && values.units.length > 0 ? (
                <Typography variant="subtitle1">
                  {values.units.map((unitNumber: number, index: number) => (
                    <span key={unitNumber}>
                      Unit {unitNumber}
                      {index < values.units.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </Typography>
              ) : (
                <Typography variant="subtitle1">-</Typography>
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Responsible User(s)',
        accessor: 'responsibleUsers',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;

          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.responsibleUsers && values.responsibleUsers.length > 0 ? (
                <Typography variant="subtitle1">
                  {values.responsibleUsers.map((user: { id: React.Key | null | undefined; name: string | undefined }, index: number) => (
                    <span key={user.id}>
                      {capitalizeEachWord(user.name)}
                      {index < values.responsibleUsers.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </Typography>
              ) : (
                '-'
              )}
            </Stack>
          );
        }
      },
      // {
      //   Header: 'Assigned Technician',
      //   accessor: 'technicianName',
      //   className: 'cell-left',
      //   disableSortBy: false,
      //   Cell: ({ row }: { row: Row }) => {
      //     const { values } = row;

      //     return (
      //       <Stack alignItems="left" direction="row" spacing={0}>
      //         {values.technicianName && user?.role?.name === 'engineering-assistant' ? (
      //           values.status == SR_STATUS.CREATED || values.status == SR_STATUS.REJECTED ? (
      //             <Stack
      //               direction="row"
      //               spacing={1}
      //               sx={{
      //                 display: 'flex',
      //                 alignItems: 'center',
      //                 justifyContent: 'space-between' // Optional if you want maximum space between items
      //               }}
      //             >
      //               <Typography variant="subtitle1">{capitalizeEachWord(values.technicianName)}</Typography>
      //               <Tooltip
      //                 componentsProps={{
      //                   tooltip: {
      //                     sx: {
      //                       backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
      //                       opacity: 0.9
      //                     }
      //                   }
      //                 }}
      //                 title="Change Technician"
      //               >
      //                 <IconButton
      //                   color="primary"
      //                   onClick={(e: MouseEvent<HTMLButtonElement>) => {
      //                     e.stopPropagation();
      //                     setSelectedSR(row.original);
      //                     setTechnicianModal(true);
      //                   }}
      //                 >
      //                   <UserEdit />
      //                 </IconButton>
      //               </Tooltip>
      //             </Stack>
      //           ) : (
      //             <Typography variant="subtitle1">{capitalizeEachWord(values.technicianName)}</Typography>
      //           )
      //         ) : values.technicianName && user?.role?.name !== 'engineering-assistant' ? (
      //           <Typography variant="subtitle1">{capitalizeEachWord(values.technicianName)}</Typography>
      //         ) : user?.role?.name !== 'engineering-assistant' ? (
      //           <Typography variant="subtitle1">-</Typography>
      //         ) : values.status == SR_STATUS.CREATED || values.status == SR_STATUS.REJECTED ? (
      //           <Button
      //             color="primary"
      //             onClick={(e: MouseEvent<HTMLButtonElement>) => {
      //               e.stopPropagation();
      //               setSelectedSR(row.original);
      //               setTechnicianModal(true);
      //             }}
      //             size="medium"
      //             startIcon={<UserAdd />}
      //             variant="contained"
      //           >
      //             Assign
      //           </Button>
      //         ) : (
      //           <Typography variant="subtitle1">-</Typography>
      //         )}
      //       </Stack>
      //     );
      //   }
      // },
      {
        Header: 'Arrival Time',
        accessor: 'arrivalTime',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.arrivalTime ? <Typography variant="subtitle1">{formatDateTime(values.arrivalTime, 'datetime')}</Typography> : '-'}
            </Stack>
          );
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
                  color: getStatusColorString(values.status),
                  borderColor: getStatusColorString(values.status)
                }}
                variant="outlined"
              />
            </Stack>
          );
        }
      }
      // {
      //   Header: 'Actions',
      //   disableSortBy: true,
      //   className: 'cell-center',
      //   Cell: ({ row }: { row: Row }) => {
      //     return (
      //       <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
      //         <Tooltip
      //           componentsProps={{
      //             tooltip: {
      //               sx: {
      //                 backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
      //                 opacity: 0.9
      //               }
      //             }
      //           }}
      //           title="Edit"
      //         >
      //           <IconButton
      //             color="primary"
      //             onClick={(e: MouseEvent<HTMLButtonElement>) => {
      //               e.stopPropagation();
      //               setSelectedSR(row.original);
      //               setServiceRequestModal(true);
      //             }}
      //           >
      //             <Edit />
      //           </IconButton>
      //         </Tooltip>
      //       </Stack>
      //     );
      //   }
      // }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.SERVICE_REQUEST} I={Actions.read} isForbidden={true}>
      {incLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 200px)' }}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </Box>
      ) : (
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
                  // setUsertoProps={(e) => {
                  //   setTechnician(e);
                  //   setCurrentPage(1);
                  // }}
                  setStatustoProps={(e) => {
                    setStatus(e);
                    setCurrentPage(1);
                  }}
                  setDispatchtoProps={(e) => {
                    setDispatch(e);
                    setCurrentPage(1);
                  }}
                  setStartDateToProps={(e) => setStartDate(e)}
                  setEndDatetoProps={(e) => setEndDate(e)}
                  setSRModelToProps={() => {
                    // setSRModal(e);
                  }}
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
                  // setUsertoProps={(e) => {
                  //   setTechnician(e);
                  //   setCurrentPage(1);
                  // }}
                  setStatustoProps={(e) => {
                    setStatus(e);
                    setCurrentPage(1);
                  }}
                  setDispatchtoProps={(e) => {
                    setDispatch(e);
                    setCurrentPage(1);
                  }}
                  setStartDateToProps={(e) => setStartDate(e)}
                  setEndDatetoProps={(e) => setEndDate(e)}
                  setSRModelToProps={() => {
                    // setSRModal(e);
                  }}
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
          {/* <FormModal loading={false} modalToggler={setTechnicianModal} open={technicianModal} closeOnBackDropClick={false}>
            <AddTechnicianForm
              closeModal={(value) => {
                setTechnicianModal(value);
                SRRefetch();
              }}
              serviceRequest={selectedSR}
            />
          </FormModal> */}
          {/* <FormModal loading={false} modalToggler={setServiceRequestModal} open={serviceRequestModal} closeOnBackDropClick={false}>
            <ServiceRequestForm
              action={FormActions.EDIT}
              serviceRequest={selectedSR}
              closeModal={(value: any) => {
                setServiceRequestModal(value);
              }}
            />
          </FormModal> */}
        </MainCard>
      )}
    </CustomCan>
  );
};

export default ServiceRequests;
