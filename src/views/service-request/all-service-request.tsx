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
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  ButtonGroup,
  Box
} from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers';
import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { DropDownProps } from 'types/common';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import moment from 'moment-timezone';
import { ResponsibleUser, ServiceRequest, ServiceRequestParams } from 'types/service-request';
import { useGetServiceRequests, useResponsibleUsersFromRole } from 'hooks/service-request/service-request';
import { capitalizeEachWord, capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import { useRouter } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { getStatusColorString } from 'utils/statusColor';
import { ThemeMode } from 'types/config';
import { useGetMasterOrganizationUsers } from 'hooks/user/user';
import { useGetSiteForFilter } from 'hooks/site/site';
import { SiteFilterParams } from 'types/site';
import { PROTOCOL_TYPE, Unit } from 'types/unit';
import { useGetUnits } from 'hooks/dlc/dlc';
import { CircularProgress } from '@mui/material';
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
  setStatustoProps: (index: string | undefined) => void;
  setDispatchtoProps: (index: string | undefined) => void;
  setStartDateToProps: (index: Date | null) => void;
  setEndDatetoProps: (index: Date | null) => void;
  setUnitToProps: (index: string) => void;
  setCsAgentToProps: (index: string) => void;
  setSiteToProps: (index: string) => void;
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
  setUnitToProps,
  setCsAgentToProps,
  setSiteToProps
}: Props) {
  const theme = useTheme();
  const now = moment();
  const router = useRouter();
  const dayBefore = now.clone().subtract(1, 'days');
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [preSelectedDispatchUser, setPreSelectedDispatchUser] = useState<DropDownProps>();
  const { user } = useAuthStore.getState();
  const [selectedButton, setSelectedButton] = useState('1D');
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [selectedSite, setSelectedSite] = useState<string | undefined>(undefined);
  const [selectedUnitId, setSelectedUnitId] = useState<string | undefined>(undefined);
  const [selectedCsAgent, setSelectedCsAgent] = useState<any>();
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.format('YYYY-MM-DD HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(new Date(now.format('YYYY-MM-DD HH:mm:ss')));

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    setPageSize,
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

  const buttons = [
    { label: '6H', value: '6H' },
    { label: '12H', value: '12H' },
    { label: '1D', value: '1D' },
    { label: '1W', value: '1W' },
    { label: '2W', value: '2W' },
    { label: '1M', value: '1M' },
    { label: '3M', value: '3M' }
  ];

  const params: SiteFilterParams = {
    limit: 30,
    search: search
  };

  // const { isLoading: loadingUsers, data: userDataList } = useGetTechniciansFromRole('technician');
  const { isLoading: loadingDispatchs, data: dispatchDataList } = useResponsibleUsersFromRole();
  const { isLoading: loadingMasterUsers, data: masterUsersList } = useGetMasterOrganizationUsers(
    user?.organization?.masterOrganization ?? false
  );
  const { isLoading: loadingSites, data: sitesList } = useGetSiteForFilter(params);
  const { isLoading: loadingUnits, data: unitDataList } = useGetUnits(selectedSite);

  useEffect(() => {
    setSelectedUnitId(undefined);
    setUnitToProps('');
  }, [selectedSite]);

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

  const getCsAgents = () => {
    if (!masterUsersList?.length) {
      return [];
    }

    const usersByName = masterUsersList.reduce(
      (acc, user) => {
        if (user.id && user.firstName && user.lastName) {
          const fullName = `${user.firstName.trim()} ${user.lastName.trim()}`;
          if (!acc[fullName]) {
            acc[fullName] = [];
          }
          acc[fullName].push(user);
        }
        return acc;
      },
      {} as Record<string, any[]>
    );

    const users = Object.entries(usersByName).flatMap(([fullName, users]) => {
      if (users.length === 1) {
        return [
          {
            value: users[0].id!,
            label: fullName,
            searchKey: fullName.toLowerCase()
          }
        ];
      }

      return users.map((user, index) => ({
        value: user.id!,
        label: `${fullName} (${index + 1})`,
        searchKey: `${fullName}`.toLowerCase()
      }));
    });

    return users.sort((a, b) => a.label.localeCompare(b.label));
  };

  const getUnits = () => {
    if (unitDataList && unitDataList.length > 0) {
      const unitList = unitDataList?.map((item: Unit) => item);
      const units = unitList
        .filter((data: Unit) => data.protocolType !== PROTOCOL_TYPE.LORAWAN)
        .map((data: Unit) => {
          return {
            value: data.unit,
            label: `${capitalizeEachWord(data.description)} - ${data.unit}`
          };
        })
        .sort((a: any, b: any) => {
          const labelA = typeof a.value === 'string' ? a.value : '';
          const labelB = typeof b.value === 'string' ? b.value : '';
          return labelA.localeCompare(labelB, undefined, { numeric: true, sensitivity: 'base' });
        });
      return units as unknown as DropDownProps[];
    }
    return [];
  };

  const getSites = () => {
    if (sitesList && sitesList.length > 0) {
      const sites = sitesList
        .map((data: any) => ({
          value: data?.hostName,
          label: data?.nickName
        }))
        .sort((a, b) => a?.label?.localeCompare(b?.label, undefined, { numeric: true, sensitivity: 'base' }));

      return sites as DropDownProps[];
    }
    return [];
  };

  const handleButtonClick = (value: string) => {
    setSelectedButton(value);
    let newStartDate: moment.Moment | null = null;

    switch (value) {
      case '6H':
        newStartDate = now.clone().subtract(6, 'hours');

        break;
      case '12H':
        newStartDate = now.clone().subtract(12, 'hours');

        break;
      case '1D':
        newStartDate = now.clone().subtract(1, 'days');

        break;
      case '1W':
        newStartDate = now.clone().subtract(1, 'weeks');

        break;
      case '2W':
        newStartDate = now.clone().subtract(2, 'weeks');

        break;
      case '1M':
        newStartDate = now.clone().subtract(1, 'months');

        break;
      case '3M':
        newStartDate = now.clone().subtract(3, 'months');

        break;
      default:
        newStartDate = null;

        break;
    }

    const formattedStartDate = newStartDate ? new Date(moment(newStartDate).format('MM/DD/YYYY HH:mm:ss')) : null;
    const formattedNow = new Date(now.format('MM/DD/YYYY HH:mm:ss'));

    setStartDateToProps(formattedStartDate);
    setStartDate(formattedStartDate);
    setEndDatetoProps(formattedNow);
    setEndDate(formattedNow);
  };

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          direction="row"
          flexWrap="wrap"
          alignItems={matchDownSM ? 'stretch' : 'center'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 3, pb: 0 }}
        >
          <Stack direction="row" flexWrap="wrap" sx={{ flex: 1, gap: 2 }}>
            {/* <Autocomplete
              fullWidth
              id="user"
              value={preSelectedUser || null}
              options={getUsers()}
              getOptionLabel={(option) => option.label || ''}
              isOptionEqualToValue={(option, value) => option.value === value.value}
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
                    setDispatchtoProps(newValue?.value as string);
                    setPreSelectedDispatchUser(newValue as DropDownProps);
                  }}
                  renderInput={(params) => <TextField {...params} placeholder="Responsible User" />}
                />
              )}
            {user?.organization?.masterOrganization && (
              <Autocomplete
                fullWidth
                id="cs-agent"
                value={selectedCsAgent}
                options={getCsAgents()}
                getOptionLabel={(option) => option.label || ''}
                isOptionEqualToValue={(option, value) => option.value === value.value}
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
                  setCsAgentToProps(newValue?.value as string);
                  setSelectedCsAgent(newValue as DropDownProps);
                }}
                renderInput={(params) => <TextField {...params} placeholder="CS Agent" />}
              />
            )}
            <Autocomplete
              fullWidth
              id="status"
              options={statusOptions}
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
                setStatustoProps(newValue?.value as string);
              }}
              renderInput={(params) => <TextField {...params} placeholder="Status" />}
            />
            <Autocomplete
              fullWidth
              id="sites"
              options={getSites()}
              loading={loadingSites}
              loadingText="Loading sites..."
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
                setSelectedSite(newValue?.value as string);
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
            <Select
              id="units"
              sx={{ width: '200px', height: '47px' }}
              value={selectedUnitId || ''}
              disabled={!selectedSite}
              displayEmpty
              onChange={(event: SelectChangeEvent<string>) => {
                const selectedUnitValue = event.target.value;
                const selectedUnit = getUnits().find((item) => String(item.value) === selectedUnitValue);
                if (selectedUnit) {
                  setUnitToProps(String(selectedUnit.value));
                  setSelectedUnitId(String(selectedUnit.value));
                }
              }}
              renderValue={(selected) => {
                if (!selected) {
                  return <Typography sx={{ color: 'text.secondary' }}>Unit</Typography>;
                }
                if (loadingUnits) {
                  return <Typography>Loading units...</Typography>;
                }
                const selectedType = getUnits().find((item) => String(item.value) === selected);
                return selectedType ? <Typography>{capitalizeFirstLetter(selectedType.label)}</Typography> : <Typography>Unit</Typography>;
              }}
            >
              {loadingUnits ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50px' }}>
                  <CircularProgress size={20} />
                </Box>
              ) : unitDataList && unitDataList?.length > 0 ? (
                getUnits().map((column: DropDownProps) => (
                  <MenuItem key={String(column.value)} value={String(column.value)}>
                    <ListItemText primary={capitalizeFirstLetter(column.label)} />
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No Units Available</MenuItem>
              )}
            </Select>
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
            <ButtonGroup variant="text" aria-label="text button group">
              {buttons.map((button) => (
                <Button
                  key={button.value}
                  onClick={() => handleButtonClick(button.value)}
                  style={{
                    color: selectedButton === button.value ? '#A1AEB1' : '#2AA1AF',
                    margin: '0 5px'
                  }}
                >
                  {button.label}
                </Button>
              ))}
            </ButtonGroup>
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
            isDataLoading={isDataLoading || loadingDispatchs || loadingMasterUsers || loadingSites}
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

const AllServiceRequests = () => {
  const { mutateAsync: getIncident } = useGetIncidentByIncidentIdMutation();
  const theme = useTheme();
  const router = useRouter();
  const mode = theme.palette.mode;
  const now = moment();
  const dayBefore = now.clone().subtract(1, 'days');
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [status, setStatus] = useState<string>();
  const [dispatch, setDispatch] = useState<string>();
  const [startDate, setStartDate] = useState<Date | null>(dayBefore.toDate());
  const [endDate, setEndDate] = useState<Date | null>(now.toDate());
  const [csAgent, setCsAgent] = useState<string>();
  const [site, setSite] = useState<string>();
  const [unit, setUnitId] = useState<string>();
  const [incLoading, setIncLoading] = useState<boolean>(false);
  const { user } = useAuthStore.getState();

  const srParams: ServiceRequestParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    startDate: startDate ? new Date(startDate).toISOString() : '',
    endDate: endDate ? new Date(endDate).toISOString() : '',
    // technician: technician,
    status: status,
    dispatch: user?.role_id === 4 ? user.id : dispatch,
    hostName: site,
    createdBy: csAgent,
    unitId: unit
  };

  const { isLoading: loadingSRs, data: data, refetch: SRRefetch, isFetching } = useGetServiceRequests(srParams);

  if (user?.role_id === 4 && data) {
    // Separate SRs assigned to the user and those assigned to technicians
    const userSRs = data?.data?.filter((sr: ServiceRequest) => sr.responsiblePersonName === user.id) || [];

    // Sort each array by createdAt
    userSRs.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    // Merge or handle separately based on your requirements
    data.data = [...userSRs];
  }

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
        Header: 'Site',
        accessor: 'hostName',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.hostName ? <Typography variant="subtitle1">{values.hostName}</Typography> : '-'}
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
      //         {values.technicianName ? (
      //           <Typography variant="subtitle1">{capitalizeEachWord(values.technicianName)}</Typography>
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
        Header: 'Created By',
        accessor: 'createdByName',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack alignItems="left" direction="row" spacing={0}>
              {values.createdByName ? <Typography variant="subtitle1">{values.createdByName}</Typography> : '-'}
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
    <CustomCan a={Subjects.GLOBAL_SERVICE_REQUEST} I={Actions.read} isForbidden={true}>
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
                  setUnitToProps={(e) => setUnitId(e)}
                  setCsAgentToProps={(e) => setCsAgent(e)}
                  setSiteToProps={(e) => setSite(e)}
                />
              ) : (
                <TableComponent
                  columns={columns as Column[]}
                  data={[]}
                  handleClick={handleClick}
                  isDataLoading={loadingSRs}
                  loading={loading}
                  rows={10}
                  perPage={perPage}
                  setPerPageToProps={(e) => setPerPage(e)}
                  setSortByToProps={(e) => {
                    setSortBy(e);
                  }}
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
                  setUnitToProps={() => {}}
                  setCsAgentToProps={() => {}}
                  setSiteToProps={() => {}}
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

export default AllServiceRequests;
