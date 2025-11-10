'use client';

import React, { FC, Suspense, useEffect, useMemo, useState, MouseEvent } from 'react';
import {
  Stack,
  Grid,
  useMediaQuery,
  styled,
  useTheme,
  Typography,
  TableRow,
  Button,
  Autocomplete,
  TextField,
  Dialog,
  Chip,
  Tooltip,
  ButtonGroup,
  CircularProgress
} from '@mui/material';

import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { AutoSuggestProps, DropDownProps, FormActions } from 'types/common';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import moment from 'moment-timezone';
import { useGetIncident } from 'hooks/incident/incident';
import { AddCircle, Edit } from 'iconsax-react';
import { Incident, Priority, TransformedIncident } from 'types/incident';
import { useAuthStore } from 'store/auth';
import { useParams, useRouter } from 'next/navigation';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import { useGetMasterOrganizationUsers, useGetUser } from 'hooks/user/user';
import { getStatusConfig, STATUS_CONFIG, StatusType } from './constants/status';
import { PRIORITIES } from './constants/priorities';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import ServiceRequestButton from './_components/ServiceRequestButton';
import { useGetSiteForFilter } from 'hooks/site/site';
import { CloseRounded } from '@mui/icons-material';
import { useGetAlertType } from 'hooks/alert/alert';
import { capitalizeFirstLetter, convertSnakeToWords, formatDateTime } from 'utils/formatter';
import { UserUseParams } from 'types/user';
import { useCustomerStore } from 'store/customer';
import { Customer } from 'types/customer';
import { SiteFilterParams } from 'types/site';
import { useTableFilters } from 'hooks/useTableFilters';

const CreateIncidentForm = React.lazy(() => import('./create-incident-form'));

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

const userQueryParams: UserUseParams = {
  perPage: 100,
  pageNumber: 1,
  sortBy: 'asc',
  enabled: true
};

interface IncidentsProps {
  showAllIncidents?: boolean;
}

interface Props {
  columns: Column[];
  data: TransformedIncident[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  userList?: any;
  priorityList?: Priority[];
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  renderRowSubComponent?: FC<any>;
  userSearchQuery: string;
  setUserSearchQuery: (query: string) => void;
  allIncidents?: boolean;
  createdBySearchQuery?: string;
  setCreatedBySearchQuery?: (query: string) => void;
}

function TableComponent({ columns, data, perPage, isDataLoading, setSortByToProps, setUserSearchQuery, allIncidents = false }: Props) {
  const theme = useTheme();
  const now = moment();
  const router = useRouter();
  const { filters, updateFilters } = useTableFilters('incident');
  const endOfToday = now.clone().endOf('day');
  const dayBefore = now.clone().subtract(1, 'days');
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.format('MM/DD/YYYY HH:mm:ss')));
  const [endDate, setEndDate] = useState<Date | null>(
    new Date(allIncidents ? now.format('MM/DD/YYYY HH:mm:ss') : endOfToday.format('MM/DD/YYYY HH:mm:ss'))
  );
  const [selectedButton, setSelectedButton] = useState('1D');
  const [error, setError] = useState<string | null>(null);
  const [incidentModal, setIncidentModal] = useState<boolean>(false);

  const [isValueSelected, setIsValueSelected] = useState<boolean>(false);
  const [preSelectedUser, setPreSelectedUser] = useState<any>(filters.user || null);
  const [loggedInUserID, setLoggedInUserID] = useState<string>('');
  const { user } = useAuthStore.getState();
  const loggedUserEmail = user?.email;

  const [isCreatedByMeSelected, setIsCreatedByMeSelected] = useState<boolean>(false);
  const [createdByUserID, setCreatedByUserID] = useState<string>('');
  const [isOpenServiceRequest, setIsOpenServiceRequest] = useState<boolean>(false);
  const [selectedHostName, setSelectedHostName] = useState<string | undefined>(filters.hostName || undefined);
  const [organizationId, setOrganizationId] = useState<string | undefined>(filters.organization || undefined);
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [createdBySelectedUser, setCreatedBySelectedUser] = useState<any>(filters.createdBy || null);

  const { isLoading: loadingUsers, data: userData } = useGetUser(userQueryParams);
  const { isLoading: loadingMasterUsers, data: masterUsersList } = useGetMasterOrganizationUsers(
    user?.organization?.masterOrganization ?? false
  );

  const { data: alertTypesList, isLoading: isAlertTypesLoading } = useGetAlertType();

  const params: SiteFilterParams = {
    limit: 10000,
    search: search,
    organizationId: organizationId
  };

  const { isLoading: loadingSites, data: sitesList, refetch: refetchSiteFilter, isFetching } = useGetSiteForFilter(params);
  const { customers } = useCustomerStore.getState();

  const {
    getTableProps,
    getTableBodyProps,
    setPageSize,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    visibleColumns,
    page,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: perPage,
        hiddenColumns: ['id']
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

  // Initialize loggedInUserID with current user's ID
  useEffect(() => {
    if (userData?.data && loggedUserEmail) {
      const currentUser = userData.data.find((u: any) => u.email === loggedUserEmail);
      if (currentUser && currentUser.id) {
        setLoggedInUserID(currentUser.id);
      }
    }
  }, [userData, loggedUserEmail]);

  // Sync local state with filter values
  useEffect(() => {
    if (filters.user) {
      const usr = userData?.data?.find((u: any) => u.id === filters.user);
      if (usr && usr.id) {
        setPreSelectedUser({
          value: usr.id as string,
          label: `${usr.firstName} ${usr.lastName}`
        });
        // Check if the selected user is the current logged-in user
        const currentUser = userData?.data?.find((u: any) => u.email === loggedUserEmail);
        if (currentUser && currentUser.id === usr.id) {
          setIsValueSelected(true);
        } else {
          setIsValueSelected(false);
        }
      }
    }
  }, [filters.user, userData, loggedUserEmail]);

  useEffect(() => {
    if (filters.createdBy) {
      const usr = userData?.data?.find((u: any) => u.id === filters.createdBy);
      if (usr && usr.id) {
        setCreatedBySelectedUser({
          value: usr.id as string,
          label: `${usr.firstName} ${usr.lastName}`
        });
        setCreatedByUserID(usr.id);
        // Only set to true if the selected user is the logged-in user
        setIsCreatedByMeSelected(usr.id === loggedInUserID);
      }
    } else {
      // If no createdBy filter, reset the selection
      setIsCreatedByMeSelected(false);
    }
  }, [filters.createdBy, userData, loggedInUserID]);

  useEffect(() => {
    if (filters.organization) {
      setOrganizationId(filters.organization!);
    }
  }, [filters.organization]);

  useEffect(() => {
    if (filters.hostName) {
      setSelectedHostName(filters.hostName!);
    }
  }, [filters.hostName]);

  useEffect(() => {
    if (filters.startDate) {
      setStartDate(new Date(filters.startDate));
    }
  }, [filters.startDate]);

  useEffect(() => {
    if (filters.endDate) {
      setEndDate(new Date(filters.endDate));
    }
  }, [filters.endDate]);

  useEffect(() => {
    if (filters.serviceRequest !== undefined) {
      setIsOpenServiceRequest(filters.serviceRequest);
    }
  }, [filters.serviceRequest]);

  // Clear hostName and unitNumber filters on mount
  useEffect(() => {
    const filtersToClear: any = { hostName: undefined, unitNumber: undefined };
    // If not all incidents page, also clear organizationId
    if (!allIncidents) {
      filtersToClear.organizationId = undefined;
    }
    if (filters.hostName || filters.unitNumber || (filters.organizationId && !allIncidents)) {
      updateFilters(filtersToClear);
    }
  }, [allIncidents]);

  const statusOptions: DropDownProps[] = Object.entries(STATUS_CONFIG).map(([value, config]) => ({
    value,
    label: config.label
  }));

  const priorityOptions: DropDownProps[] = PRIORITIES.map((priority) => ({
    value: priority.value,
    label: priority.label
  }));

  const getOrganizations = () => {
    if (user?.organization?.masterOrganization && Array.isArray(customers)) {
      const customerList = customers.map((data: Customer) => ({
        id: data.id,
        label: `${data.name + '-' + data.groupId}`
      }));

      customerList.sort((a, b) => a.label.localeCompare(b.label));

      return customerList as AutoSuggestProps[];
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
            label: fullName
          }
        ];
      }

      return users.map((user, index) => ({
        value: user.id!,
        label: `${fullName} (${index + 1})`
      }));
    });

    return users.sort((a, b) => a.label.localeCompare(b.label));
  };

  const handleAssigntoMe = () => {
    if (!isValueSelected) {
      const usr = userData?.data.find((usr: any) => usr.email === loggedUserEmail);
      if (usr && usr.id) {
        setUserSearchQuery(loggedUserEmail || '');
        setLoggedInUserID(usr.id);
        setPreSelectedUser({
          value: usr.id as string,
          label: `${usr.firstName} ${usr.lastName}`
        });
        updateFilters({ user: usr.id });
      }
    } else {
      setPreSelectedUser(null);
      updateFilters({ user: undefined });
      setUserSearchQuery('');
      setLoggedInUserID('');
    }
    setIsValueSelected(!isValueSelected);
  };

  const handleCreatedByMe = () => {
    if (!isCreatedByMeSelected) {
      const usr = userData?.data.find((usr: any) => usr.email === loggedUserEmail);

      if (usr && usr.id) {
        setCreatedByUserID(usr.id);
        updateFilters({ createdBy: usr.id });
        setCreatedBySelectedUser({
          value: usr.id as string,
          label: `${usr.firstName} ${usr.lastName}`
        });

        if (usr.id === createdByUserID) {
          setIsCreatedByMeSelected(true);
        }
      }
    } else {
      setCreatedByUserID('');
      updateFilters({ createdBy: undefined });
      setCreatedBySelectedUser(null);
    }
    setIsCreatedByMeSelected(!isCreatedByMeSelected);
  };

  useEffect(() => {
    if (createdByUserID) {
      updateFilters({ createdBy: createdByUserID });
    }
  }, [createdByUserID]);

  useEffect(() => {
    refetchSiteFilter();
  }, [organizationId]);

  const getSites = (): DropDownProps[] => {
    if (sitesList && sitesList.length > 0) {
      const sites = sitesList
        .map((data: any) => ({
          value: data?.siteIdentifier,
          label: data?.hostName?.toString().trim() || ''
        }))
        .sort((a, b) => a.label?.localeCompare(b.label, undefined, { sensitivity: 'base' }));

      return sites;
    }
    return [];
  };

  const getAlertTypes = () => {
    const alertTypes =
      alertTypesList?.map((alertType: any) => ({
        value: alertType._id,
        label: alertType.name
      })) || [];

    // Inject "Other" alert type
    alertTypes.push({ value: 'other', label: 'Other' });

    return alertTypes;
  };

  useEffect(() => {
    if (matchDownSM) {
      setHiddenColumns(['id']);
    } else {
      setHiddenColumns(['id']);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matchDownSM]);

  const handleStartDateChange = (newDate: Date | null) => {
    setStartDate(newDate);
    updateFilters({ startDate: newDate });
    setSelectedButton('');
    setError(null);
  };

  const handleEndDateChange = (newDate: Date | null) => {
    if (startDate && newDate && newDate < startDate) {
      setEndDate(new Date(now.format('MM/DD/YYYY HH:mm:ss')));
      setError('End date must be after the start date');
    } else {
      setEndDate(newDate);
      updateFilters({ endDate: newDate });
      setSelectedButton('');
      setError(null);
    }
  };

  const getAvailableUnits = (selectedSite: string | undefined) => {
    if (!data || !selectedSite) {
      return [];
    }

    const uniqueUnits = Array.from(new Set(data.filter((item) => item.hostName === selectedSite).map((item) => item.unitNumber))).sort(
      (a, b) => a - b
    );

    return uniqueUnits.map((unit) => ({
      value: unit,
      label: `Unit ${unit}`
    }));
  };

  const handleSiteChange = (newValue: any) => {
    const site = newValue?.value;
    setSelectedHostName(site);
    updateFilters({ hostName: site });
    updateFilters({ unitNumber: undefined });
  };

  const buttons = [
    { label: '6H', value: '6H' },
    { label: '12H', value: '12H' },
    { label: '1D', value: '1D' },
    { label: '1W', value: '1W' },
    { label: '2W', value: '2W' },
    { label: '1M', value: '1M' },
    { label: '3M', value: '3M' }
  ];

  const handleButtonClick = (value: string) => {
    setSelectedButton(value);
    let newStartDate: moment.Moment | null = null;
    const currentDate = moment();

    switch (value) {
      case '6H':
        newStartDate = currentDate.clone().subtract(6, 'hours');
        break;
      case '12H':
        newStartDate = currentDate.clone().subtract(12, 'hours');
        break;
      case '1D':
        newStartDate = currentDate.clone().subtract(1, 'days');
        break;
      case '1W':
        newStartDate = currentDate.clone().subtract(1, 'weeks');
        break;
      case '2W':
        newStartDate = currentDate.clone().subtract(2, 'weeks');
        break;
      case '1M':
        newStartDate = currentDate.clone().subtract(1, 'months');
        break;
      case '3M':
        newStartDate = currentDate.clone().subtract(3, 'months');
        break;
      default:
        newStartDate = null;
        break;
    }

    const formattedStartDate = newStartDate ? new Date(newStartDate.format('MM/DD/YYYY HH:mm:ss')) : null;
    const formattedNow = new Date(currentDate.format('MM/DD/YYYY HH:mm:ss'));

    updateFilters({ startDate: formattedStartDate });
    setStartDate(formattedStartDate);
    updateFilters({ endDate: formattedNow });
    setEndDate(formattedNow);

    setError(null);
  };

  const handleOpenServiceRequest = () => {
    setIsOpenServiceRequest(!isOpenServiceRequest);
    updateFilters({ serviceRequest: !isOpenServiceRequest });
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
          <Dialog
            onClose={setIncidentModal}
            open={incidentModal}
            maxWidth="md"
            fullWidth
            sx={{
              '& .MuiDialog-paper': {
                margin: { xs: 2, sm: 4 },
                width: '100%',
                maxWidth: { sm: '600px', md: '900px' }
              }
            }}
          >
            <CreateIncidentForm
              closeModal={(value) => {
                setIncidentModal(value);
              }}
              action={FormActions.ADD}
            />
          </Dialog>

          <Stack direction="row" flexWrap="wrap" sx={{ flex: 1, gap: 2 }}>
            <Autocomplete
              fullWidth
              id="user"
              value={preSelectedUser}
              options={getCsAgents()}
              getOptionLabel={(option) => option.label || ''}
              onInputChange={(event, value) => setUserSearchQuery(value)}
              isOptionEqualToValue={(option, value) => option.value === value.value}
              sx={{
                width: '180Px',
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
                updateFilters({ user: newValue?.value as string });
                setPreSelectedUser(newValue as DropDownProps);
                if (newValue?.value == loggedInUserID) {
                  setIsValueSelected(true);
                } else {
                  setIsValueSelected(false);
                }
              }}
              renderInput={(params) => <TextField {...params} placeholder="Assigned To" />}
            />

            <Button
              color={isValueSelected ? 'primary' : 'secondary'}
              onClick={() => handleAssigntoMe()}
              sx={{ width: '180Px', height: '47px' }}
              variant="contained"
            >
              {isValueSelected ? (
                <>
                  Assigned To Me <CloseRounded />
                </>
              ) : (
                'Assigned To Me'
              )}
            </Button>

            <Autocomplete
              fullWidth
              id="created-by-user"
              value={createdBySelectedUser}
              options={getCsAgents()}
              getOptionLabel={(option) => option.label || ''}
              isOptionEqualToValue={(option, value) => option.value === value.value}
              sx={{
                width: '180Px',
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
                updateFilters({ createdBy: newValue?.value as string });
                setCreatedBySelectedUser(newValue as DropDownProps);
                if (newValue?.value === createdByUserID) {
                  setIsCreatedByMeSelected(true);
                } else {
                  setIsCreatedByMeSelected(false);
                }
              }}
              renderInput={(params) => <TextField {...params} placeholder="Created By" />}
            />

            {allIncidents && (
              <>
                <Button
                  color={isCreatedByMeSelected ? 'primary' : 'secondary'}
                  onClick={handleCreatedByMe}
                  sx={{ width: '180Px', height: '47px' }}
                  variant="contained"
                >
                  {isCreatedByMeSelected ? (
                    <>
                      Created By Me <CloseRounded />
                    </>
                  ) : (
                    ' Created By Me'
                  )}
                </Button>
              </>
            )}

            {allIncidents && (
              <>
                <Autocomplete
                  fullWidth
                  id="organization"
                  value={getOrganizations().find((option) => option.id === filters.organizationId) || null}
                  options={getOrganizations()}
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
                    setOrganizationId(newValue?.id as string);
                    updateFilters({ organizationId: newValue?.id as string });
                  }}
                  renderInput={(params) => <TextField {...params} placeholder="Organization" />}
                />

                <Autocomplete
                  fullWidth
                  id="sites"
                  options={getSites()}
                  loading={loadingSites || isFetching}
                  loadingText="Loading sites..."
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
                  onChange={(event, newValue) => handleSiteChange(newValue)}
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
                            {loadingSites || isFetching ? <CircularProgress color="inherit" size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                    />
                  )}
                />

                {selectedHostName && (
                  <Autocomplete
                    fullWidth
                    id="unit-number"
                    options={getAvailableUnits(selectedHostName)}
                    disabled={!selectedHostName}
                    sx={{
                      width: '180Px',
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
                      updateFilters({ unitNumber: newValue?.value });
                    }}
                    renderInput={(params) => <TextField {...params} placeholder={selectedHostName ? 'Select Unit' : 'Select Site First'} />}
                  />
                )}
              </>
            )}
            <Autocomplete
              fullWidth
              id="status"
              value={statusOptions.find((option) => option.value === filters.status) || null}
              options={statusOptions}
              sx={{
                width: '180Px',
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
                updateFilters({ status: newValue?.value as StatusType });
              }}
              renderInput={(params) => <TextField {...params} placeholder="Status" />}
            />
            <Autocomplete
              fullWidth
              id="priority"
              value={priorityOptions.find((option) => option.value === filters.priority) || null}
              options={priorityOptions}
              sx={{
                width: '180Px',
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
                updateFilters({ priority: newValue?.value as any });
              }}
              renderInput={(params) => <TextField {...params} placeholder="Priority" />}
            />

            <Autocomplete
              fullWidth
              id="alertType"
              value={getAlertTypes().find((option) => option.value === filters.alertType) || null}
              options={getAlertTypes()}
              sx={{
                width: '180Px',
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
                updateFilters({ alertType: newValue?.value as any });
              }}
              renderInput={(params) => <TextField {...params} placeholder="Alert Type" />}
            />

            <Button
              color={isOpenServiceRequest ? 'primary' : 'secondary'}
              onClick={() => handleOpenServiceRequest()}
              sx={{ width: '180Px', height: '47px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}
              variant="contained"
            >
              {isOpenServiceRequest ? (
                <>
                  Open Service Request <CloseRounded />
                </>
              ) : (
                'Open Service Request'
              )}
            </Button>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                value={startDate}
                onChange={handleStartDateChange}
                sx={{ width: '210Px', height: '47px' }}
                slotProps={{
                  textField: {
                    placeholder: 'From'
                  }
                }}
              />
            </LocalizationProvider>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                value={endDate}
                onChange={handleEndDateChange}
                minDateTime={startDate ?? undefined}
                sx={{ width: '210Px', height: '47px' }}
                slotProps={{
                  textField: {
                    placeholder: 'To'
                  }
                }}
              />
            </LocalizationProvider>
            {error && (
              <Typography color="error" variant="caption">
                {error}
              </Typography>
            )}
            {allIncidents && (
              <ButtonGroup variant="text" aria-label="text button group">
                {buttons.map((button) => (
                  <Button
                    key={button.value}
                    onClick={() => handleButtonClick(button.value)}
                    sx={{
                      color: selectedButton === button.value ? theme.palette.grey[500] : theme.palette.primary.main,
                      margin: '0 5px',
                      '&:hover': {
                        backgroundColor: theme.palette.primary.lighter
                      }
                    }}
                  >
                    {button.label}
                  </Button>
                ))}
              </ButtonGroup>
            )}
          </Stack>

          {user?.organization?.masterOrganization && !allIncidents && (
            <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={2}>
              <CustomCan a={Subjects.INCIDENT} I={Actions.read} isForbidden={false}>
                <Button
                  color="secondary"
                  onClick={() => {
                    setIncidentModal(true);
                  }}
                  size="medium"
                  startIcon={<AddCircle />}
                  variant="contained"
                  sx={{ width: '180Px', height: '47px' }}
                >
                  Create Incident
                </Button>
              </CustomCan>
            </Stack>
          )}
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
            isDataLoading={isDataLoading || loadingUsers || loadingSites || loadingMasterUsers || isAlertTypesLoading}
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
              router.push(`/${e.hostName}/incident/${e.id}`);
            }}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const Incidents = ({ showAllIncidents = false }: IncidentsProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const now = moment();
  const { user } = useAuthStore.getState();
  const { filters } = useTableFilters('incident');
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');
  const [incidentId, setIncidentId] = useState<string>();
  const [openDialog, setOpenDialog] = useState(false);
  const [modal, setModal] = useState<boolean>(false);
  const params = useParams();
  const currentSite = params?.id as string;
  const [perPage, setPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const endOfToday = now.clone().endOf('day');
  const dayBefore = now.clone().subtract(1, 'days');
  const [startDate, setStartDate] = useState<Date | null>(
    filters.startDate ? new Date(filters.startDate) : new Date(dayBefore.format('MM/DD/YYYY HH:mm:ss'))
  );
  const [endDate, setEndDate] = useState<Date | null>(
    filters.endDate
      ? new Date(filters.endDate)
      : new Date(showAllIncidents ? now.format('MM/DD/YYYY HH:mm:ss') : endOfToday.format('MM/DD/YYYY HH:mm:ss'))
  );

  const [createdBySearchQuery, setCreatedBySearchQuery] = useState<string>('');

  const { data: userList } = useGetUser(userQueryParams);

  useEffect(() => {
    if (filters.startDate && (!startDate || startDate.getTime() !== new Date(filters.startDate).getTime())) {
      setStartDate(new Date(filters.startDate));
    }
    if (filters.endDate && (!endDate || endDate.getTime() !== new Date(filters.endDate).getTime())) {
      setEndDate(new Date(filters.endDate));
    }
  }, [filters.startDate, filters.endDate, startDate, endDate]);

  const queryParams = {
    page: currentPage || 1,
    pageSize: perPage || 10,
    orderBy: sortBy ? (sortBy.startsWith('-') ? sortBy.substring(1) : sortBy) : 'createdAt',
    sortOrder: sortBy ? (sortBy?.startsWith('-') ? 'desc' : 'asc') : 'desc',
    title: '',
    siteId: showAllIncidents ? filters.hostName : undefined,
    hostName: currentSite ?? undefined,
    organizationId: showAllIncidents ? filters.organizationId : null,
    incidentId: '',
    alertType: filters.alertType || '',
    createdBy: filters.createdBy || '',
    updatedBy: '',
    status: filters.status,
    priority: filters.priority || '',
    assignedTo: filters.user || '',
    createdStart: filters.startDate ? new Date(filters.startDate).toISOString() : startDate?.toISOString() || '',
    createdEnd: filters.endDate ? new Date(filters.endDate).toISOString() : endDate?.toISOString() || '',
    unitNumber: showAllIncidents ? filters.unitNumber : undefined,
    hasServiceRequest: filters.serviceRequest ? filters.serviceRequest : null
  };

  const { isLoading: loadingIncidents, data: data, refetch: incidentsRefetch, isFetching } = useGetIncident(queryParams);

  useEffect(() => {
    if (currentSite) {
      incidentsRefetch();
    }
  }, [
    sortBy,
    perPage,
    currentPage,
    filters.status,
    filters.user,
    currentSite,
    filters.hostName,
    filters.organizationId,
    filters.priority,
    filters.alertType,
    filters.unitNumber,
    filters.serviceRequest,
    filters.startDate,
    filters.endDate,
    incidentsRefetch
  ]);

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const transformedData: TransformedIncident[] = useMemo(() => {
    if (!data?.results) {
      return [];
    }

    const filteredResults = data.results.map((result) => {
      const assignedToData = result?.data?.assignedTo;
      let assignedToUser = 'Unassigned';

      if (assignedToData) {
        if (typeof assignedToData === 'string') {
          const usr = userList?.data?.find((u: any) => u.id === assignedToData);
          if (usr) {
            assignedToUser = `${usr.firstName} ${usr.lastName}`;
          }
        } else {
          assignedToUser = assignedToData.fullName;
        }
      }
      return {
        ...result.data,
        assignedTo: assignedToUser,
        hostName: result?.data?.hostName || '-',
        status: result?.data?.status || 'CREATED',
        priority: result?.data?.priority
      };
    });

    return filteredResults;
  }, [data, userList, filters.serviceRequest]);

  const handleClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 5000);
  };

  const columns = React.useMemo(
    () => [
      {
        Header: 'INC. No',
        accessor: 'incidentId',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Incident;
          return (
            <Stack alignItems="left" direction="row" spacing={1}>
              <Typography variant="subtitle1">{values.incidentId || '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Incident Title',
        accessor: 'title',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Incident;
          return (
            <Stack alignItems="left" direction="column" spacing={1}>
              <Typography variant="subtitle1">{values.title}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Assigned To',
        accessor: 'assignedToFullName',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{values.assignedToFullName}</Typography>
            </Stack>
          );
        }
      },
      ...(showAllIncidents
        ? [
            {
              Header: 'Site Name',
              accessor: 'hostName',
              className: 'cell-left',
              Cell: ({ row }: { row: Row }) => {
                const { values } = row;
                return (
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Typography variant="subtitle1">{values.hostName || '-'}</Typography>
                  </Stack>
                );
              }
            }
          ]
        : []),
      {
        Header: 'Alert Type',
        accessor: 'alertType',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{capitalizeFirstLetter(convertSnakeToWords(values.alertType))}</Typography>
            </Stack>
          );
        }
      },
      {
        Header: 'Issue Type',
        accessor: 'issueType',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              {values.issueType ? (
                <Typography variant="subtitle1">{capitalizeFirstLetter(convertSnakeToWords(values.issueType))}</Typography>
              ) : (
                <Typography variant="subtitle1">-</Typography>
              )}
            </Stack>
          );
        }
      },
      {
        Header: 'Priority',
        accessor: 'priority',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          const priority = PRIORITIES.find((p) => p.value === values.priority) || PRIORITIES[2];

          let chipColor;
          switch (priority.color) {
            case 'error':
              chipColor = theme.palette.error;
              break;
            case 'warning':
              chipColor = theme.palette.warning;
              break;
            case 'success':
              chipColor = theme.palette.success;
              break;
            default:
              chipColor = theme.palette.primary;
          }

          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Chip
                label={priority.label}
                sx={{
                  bgcolor: chipColor.lighter,
                  borderColor: chipColor.light,
                  color: chipColor.dark,
                  minWidth: '100px',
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
        Header: 'Status',
        accessor: 'status',
        className: 'cell-left',
        disableSortBy: false,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          const s = (values.status as StatusType) || 'CREATED';
          const statusConfig = getStatusConfig(s);

          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Chip
                label={statusConfig.label}
                sx={{
                  bgcolor: statusConfig.bgColor,
                  borderColor: statusConfig.borderColor,
                  color: statusConfig.color,
                  minWidth: '100px',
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
        Header: 'Created At',
        accessor: 'createdAt',
        className: 'cell-left',
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Incident;
          return (
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="subtitle1">{values.createdAt ? formatDateTime(values.createdAt, 'datetime') : '-'}</Typography>
            </Stack>
          );
        }
      },
      {
        id: 'createdByFullName',
        Header: 'Created By',
        accessor: 'createdByFullName',
        disableGlobalFilter: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as Incident;
          const { createdByFullName } = values;
          return <Typography variant="subtitle1">{createdByFullName ? createdByFullName : '-'}</Typography>;
        }
      },
      {
        Header: 'Actions',
        accessor: 'actions',
        className: 'cell-left',
        disableSortBy: true,
        Cell: ({ row }: { row: Row }) => {
          const values = row.original as TransformedIncident;
          const params = useParams();
          const router = useRouter();
          const { id } = params;
          const siteId = id || values.hostName;

          const handleNavigateToServiceRequest = (serviceRequestId: string) => {
            router.push(`/${siteId}/service-request/${serviceRequestId}`);
          };

          return (
            <Stack direction="row" spacing={1} alignItems="center">
              {user?.organization?.masterOrganization && (
                <ServiceRequestButton
                  serviceRequestId={values.serviceRequestId}
                  status={values.status}
                  incidentId={values?.id}
                  defaultUnitId={values.units}
                  incidentHostName={values.hostName}
                  onNavigate={handleNavigateToServiceRequest}
                  onCreateSuccess={() => {
                    incidentsRefetch();
                  }}
                />
              )}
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
                    setIncidentId(values.id);
                    setModal(true);
                  }}
                >
                  <Edit />
                </IconButton>
              </Tooltip>
            </Stack>
          );
        }
      }
    ],
    [theme, modal]
  );

  return (
    <>
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            margin: { xs: 2, sm: 4 },
            width: '100%',
            maxWidth: { sm: '600px', md: '900px' }
          }
        }}
      >
        <Suspense fallback={<div>Loading...</div>}>
          <CreateIncidentForm action={FormActions.EDIT} closeModal={() => setOpenDialog(false)} />
        </Suspense>
      </Dialog>

      <Dialog
        onClose={setModal}
        open={modal}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            margin: { xs: 2, sm: 4 },
            width: '100%',
            maxWidth: { sm: '600px', md: '900px' }
          }
        }}
      >
        <CreateIncidentForm
          closeModal={(value) => {
            setModal(value);
          }}
          alertId={incidentId}
          action={FormActions.EDIT}
        />
      </Dialog>
      <CustomCan a={Subjects.INCIDENT} I={Actions.read} isForbidden={true}>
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
              {data?.results ? (
                <TableComponent
                  columns={columns as Column[]}
                  data={transformedData}
                  userList={userList?.data || []}
                  handleClick={handleClick}
                  isDataLoading={loadingIncidents || isFetching}
                  loading={loading}
                  rows={10}
                  perPage={perPage}
                  setPerPageToProps={(e) => setPerPage(e)}
                  setSortByToProps={(e) => setSortBy(e)}
                  userSearchQuery={userSearchQuery}
                  setUserSearchQuery={setUserSearchQuery}
                  allIncidents={showAllIncidents}
                  createdBySearchQuery={createdBySearchQuery}
                  setCreatedBySearchQuery={setCreatedBySearchQuery}
                />
              ) : (
                <TableComponent
                  columns={columns as Column[]}
                  data={[]}
                  handleClick={handleClick}
                  isDataLoading={loadingIncidents}
                  loading={loading}
                  rows={0}
                  perPage={perPage}
                  setPerPageToProps={() => {}}
                  setSortByToProps={(e) => {
                    setSortBy(e);
                  }}
                  userSearchQuery={userSearchQuery}
                  setUserSearchQuery={setUserSearchQuery}
                  allIncidents={showAllIncidents}
                  createdBySearchQuery={createdBySearchQuery}
                  setCreatedBySearchQuery={setCreatedBySearchQuery}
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
                    rows={data?.total || 0}
                    setPageSize={(e) => {
                      setPerPage(e);
                    }}
                    totalItems={data?.total || 0}
                  />
                </Grid>
              </TableRow>
            </Stack>
          </Grid>
        </MainCard>

        <Dialog
          open={openDialog}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              margin: { xs: 2, sm: 4 },
              width: '100%',
              maxWidth: { sm: '600px', md: '900px' }
            }
          }}
        >
          <CreateIncidentForm action={FormActions.EDIT} closeModal={() => setOpenDialog(false)} />
        </Dialog>
      </CustomCan>
    </>
  );
};

export default Incidents;
