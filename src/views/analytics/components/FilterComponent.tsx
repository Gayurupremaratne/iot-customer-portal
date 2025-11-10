'use client';

import { MainCard } from '@components/MainCard';
import { Autocomplete, Button, CircularProgress, Stack, TextField, Typography, useMediaQuery, useTheme } from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { useGetSiteForFilter } from 'hooks/site/site';
import { useGetMasterOrganizationUsers } from 'hooks/user/user';
import { useTableFilters } from 'hooks/useTableFilters';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useFilterStore } from 'store/analyticsFilter';
import { useAuthStore } from 'store/auth';
import { useCustomerStore } from 'store/customer';
import { AutoSuggestProps, DropDownProps } from 'types/common';
import { Customer } from 'types/customer';
import { SiteFilterParams } from 'types/site';
import { PRIORITIES } from 'views/incident/constants/priorities';

interface FilterComponentProps {
  type: string | null;
}

export const FilterComponent = ({ type }: FilterComponentProps) => {
  const theme = useTheme();
  const now = moment();
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const [search, setSearch] = useState<string | undefined>(undefined);
  const [organizationId, setOrganizationId] = useState<string | undefined>(undefined);
  const { user } = useAuthStore.getState();
  const { filters, updateFilters } = useTableFilters('analytics');
  const endOfToday = now.clone().endOf('day').toDate();
  const startOfDayBefore = now.clone().subtract(1, 'days').startOf('day').toDate();

  const asDate = (value: any) => {
    if (!value) {
      return null;
    }
    const m = moment(value);
    return m.isValid() ? m.toDate() : null;
  };

  const { updatedTime } = useFilterStore();

  const params: SiteFilterParams = {
    limit: 1000,
    search: search,
    organizationId: organizationId
  };

  const priorityOptions: DropDownProps[] = PRIORITIES.map((priority) => ({
    value: priority.value,
    label: priority.label
  }));

  const { isLoading: loadingSites, data: sitesList, refetch: refetchSiteFilter, isFetching } = useGetSiteForFilter(params);
  const { customers } = useCustomerStore.getState();
  const { isLoading: loadingMasterUsers, data: masterUsersList } = useGetMasterOrganizationUsers(
    user?.organization?.masterOrganization ?? false
  );

  useEffect(() => {
    refetchSiteFilter();
  }, [organizationId]);

  useEffect(() => {
    const start = asDate(filters.startDate);
    const end = asDate(filters.endDate);
    if (!start && !end) {
      const last24hOption = [{ value: '1D', label: 'Last 24 Hours' }, ...periodOptions].find((opt) => opt.value === '1D') || null;
      updateFilters({ startDate: startOfDayBefore, endDate: endOfToday, selectedPeriod: last24hOption });
    }
  }, []);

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

  const getCreatedByOptions = () => {
    if (!masterUsersList?.length) {
      return [];
    }

    const users = masterUsersList
      .filter((user) => Boolean(user.id) && user.firstName && user.lastName)
      .map((user) => ({
        value: user.id!,
        label: `${user.firstName.trim()} ${user.lastName.trim()}`
      }))
      .sort((a, b) => a.label.localeCompare(b.label));

    return users as DropDownProps[];
  };

  const periodOptions: DropDownProps[] = [
    { value: '6H', label: 'Last 6 Hours' },
    { value: '12H', label: 'Last 12 Hours' },
    { value: '1D', label: 'Last 24 Hours' },
    { value: '1W', label: 'Last Week' },
    { value: '2W', label: 'Last 2 Weeks' },
    { value: '1M', label: 'Last Month' },
    { value: '3M', label: 'Last 3 Months' }
  ];

  const handlePeriodOptionSelect = (value: string) => {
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
    const formattedNow = newStartDate ? new Date(now.format('MM/DD/YYYY HH:mm:ss')) : null;

    updateFilters({ startDate: formattedStartDate, endDate: formattedNow });
    // setEndDate(formattedNow);
  };

  return (
    <>
      <Stack>
        <MainCard>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="h6">Quick Filters : </Typography>
            {periodOptions.map((option) => (
              <Button
                key={option.value}
                variant={filters.selectedPeriod?.value === option.value ? 'contained' : 'outlined'}
                color={filters.selectedPeriod?.value === option.value ? 'primary' : 'secondary'}
                onClick={() => {
                  if (filters.selectedPeriod?.value === option.value) {
                    // Deselect if already selected
                    updateFilters({ selectedPeriod: null });
                    // setSelectedPeriod(null);
                    const now = moment();
                    const endOfToday = now.clone().endOf('day').toDate();
                    const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day').toDate();
                    // setStartDate(startOfDayBefore);
                    updateFilters({ startDate: startOfDayBefore });
                    // setEndDate(endOfToday);
                    updateFilters({ endDate: endOfToday });
                  } else {
                    // Select new period
                    updateFilters({ selectedPeriod: option });
                    // setSelectedPeriod(option);
                    handlePeriodOptionSelect(option.value as string);
                  }
                }}
              >
                {option.label}
              </Button>
            ))}
          </Stack>
        </MainCard>
      </Stack>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={1} justifyContent="space-between">
          <Stack direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Stack
              width={'100%'}
              alignItems="center"
              direction={matchDownSM ? 'column' : 'row'}
              spacing={2}
              justifyContent={'space-between'}
            >
              <Autocomplete
                fullWidth
                id="period"
                value={filters.selectedPeriod}
                onChange={(event, newValue) => {
                  if (newValue === null) {
                    updateFilters({ selectedPeriod: null });
                    // setSelectedPeriod(null);
                    const now = moment();
                    const endOfToday = now.clone().endOf('day').toDate();
                    const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day').toDate();
                    // setStartDate(startOfDayBefore);
                    updateFilters({ startDate: startOfDayBefore });
                    // setEndDate(endOfToday);
                    updateFilters({ endDate: endOfToday });
                  } else {
                    updateFilters({ selectedPeriod: newValue });
                    // setSelectedPeriod(newValue);
                    handlePeriodOptionSelect(newValue?.value as string);
                  }
                }}
                options={periodOptions}
                sx={{
                  width: '140px',
                  height: '47px',
                  '& .MuiOutlinedInput-root': { p: 0.8 },
                  '& .MuiAutocomplete-tag': {
                    bgcolor: 'primary.lighter',
                    border: '1px solid',
                    borderColor: 'primary.light',
                    '& .MuiSvgIcon-root': {
                      color: 'primary.main',
                      '&:hover': { color: 'primary.dark' }
                    }
                  }
                }}
                renderInput={(params) => <TextField {...params} placeholder="Period" />}
              />
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  sx={{ width: '200px', height: '47px' }}
                  value={asDate(filters.startDate)}
                  onChange={(newValue) => {
                    updateFilters({ selectedPeriod: null });
                    // setSelectedPeriod(null);
                    // setStartDate(newValue);
                    updateFilters({ startDate: newValue });
                  }}
                  slotProps={{ textField: { placeholder: 'From' } }}
                />
              </LocalizationProvider>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DateTimePicker
                  sx={{ width: '200px', height: '47px' }}
                  value={asDate(filters.endDate)}
                  onChange={(newValue) => {
                    updateFilters({ selectedPeriod: null });
                    // setSelectedPeriod(null);
                    // setEndDate(newValue);
                    updateFilters({ endDate: newValue });
                  }}
                  minDateTime={asDate(filters.startDate)}
                  slotProps={{ textField: { placeholder: 'To' } }}
                />
              </LocalizationProvider>
              <Autocomplete
                fullWidth
                id="organization"
                options={getOrganizations()}
                value={getOrganizations().find((option) => option.id === (filters as any).organization) ?? null}
                isOptionEqualToValue={(option, value) => option.id === (value as any).id}
                sx={{
                  width: '140px',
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
                  updateFilters({ organization: newValue?.id as string });
                  // setOrganization(newValue?.id as string);
                }}
                renderInput={(params) => <TextField {...params} placeholder="Organization" />}
              />
              <Autocomplete
                fullWidth
                id="sites"
                options={getSites()}
                value={getSites().find((option) => option.value === filters.site) ?? null}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                loading={loadingSites || isFetching}
                loadingText="Loading sites..."
                sx={{
                  width: '150px',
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
                  // setSite(newValue?.value as string);
                  updateFilters({ site: newValue?.value as string });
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
                          {loadingSites || isFetching ? <CircularProgress color="inherit" size={20} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }}
                  />
                )}
              />
              {type == 'ims' && (
                <Autocomplete
                  fullWidth
                  id="priority"
                  options={priorityOptions}
                  value={priorityOptions.find((option) => option.value === (filters as any).priority) ?? null}
                  isOptionEqualToValue={(option, value) => option.value === (value as any).value}
                  sx={{
                    width: '130Px',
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
                    // setPriority(newValue?.value as any);
                    updateFilters({ priority: newValue?.value as any });
                  }}
                  renderInput={(params) => <TextField {...params} placeholder="Priority" />}
                />
              )}

              <Autocomplete
                fullWidth
                id="createdBy"
                options={getCreatedByOptions()}
                value={getCreatedByOptions().find((option) => option.value === (filters as any).createdBy) ?? null}
                isOptionEqualToValue={(option, value) => option.value === (value as any).value}
                loading={loadingMasterUsers}
                loadingText="Loading users..."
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
                  // setCreatedBy(newValue?.value as string);
                  updateFilters({ createdBy: newValue?.value as string });
                }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Created By"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {loadingMasterUsers ? <CircularProgress color="inherit" size={20} /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }}
                  />
                )}
                noOptionsText="No users found"
              />
            </Stack>
          </Stack>
          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={2}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Typography style={{ color: '#9ca3af' }} variant="subtitle1">
                Last Updated : {updatedTime ? moment(updatedTime).fromNow() : '-'}
              </Typography>
            </Stack>
          </Stack>
        </Stack>
      </Stack>
    </>
  );
};
