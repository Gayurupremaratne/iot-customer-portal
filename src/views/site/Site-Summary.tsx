'use client';

import React, { useDeferredValue, useRef } from 'react';
import { FC, MouseEvent, useCallback, useEffect, useMemo, useState } from 'react';

// MATERIAL - UI
import {
  Box,
  Chip,
  Stack,
  Tooltip,
  TableRow,
  Typography,
  Grid,
  useMediaQuery,
  styled,
  useTheme,
  Button,
  ButtonGroup,
  Autocomplete,
  TextField
} from '@mui/material';

// THIRD - PARTY
import {
  Column,
  Row,
  useExpanded,
  useFilters,
  useGlobalFilter,
  usePagination,
  useResizeColumns,
  useRowSelect,
  useSortBy,
  useTable
} from 'react-table';

// PROJECT IMPORTS
import SiteView from 'sections/site/SiteView';

import { GlobalFilter, renderFilterTypes } from 'utils/react-table';

// ASSETS
import { Add, AddCircle, DocumentDownload, Edit, Eye, Filter, Flash, FlashSlash, Login, Trash } from 'iconsax-react';

// TYPES
import { ThemeMode } from 'types/config';
import SiteForm from 'sections/site/form/SiteForm';
import { AutoSuggestProps, Countries, CountryISOCOdes, FormActions, DLC_TYPE, OptionType } from 'types/common';
import { useDeleteSite, useGetReadings, useGetSiteSummary } from 'hooks/site/site';
import { Site, SiteStatus, UseSiteParams } from 'types/site';
import _, { isEmpty } from 'lodash';
import { roundToOneDecimal } from 'utils/converter';
import { HidingSelect, SortingSelect, TablePagination } from '@components/third-party';
import IconButton from '@components/@extended/IconButton';
import { MainCard } from '@components/MainCard';
import AlertDeleteModal from '@components/AlertDeleteModal';
import FormModal from '@components/FormModal';
import ScrollX from '@components/ScrollX';
import ReactTable from '@components/ReactTable';
import { useAuthStore } from 'store/auth';
import { LabelKeyObject } from 'react-csv/lib/core';
import { Customer } from 'types/customer';
import { useCustomerStore } from 'store/customer';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import EllipsisText from 'utils/EllipsisText';
import { State } from 'country-state-city';
import { useCreateSiteVisitLogs } from 'hooks/access-log/access-log';
import { useRouter } from 'next/navigation';
import { useDownloadSiteSummaryExport } from 'hooks/report/report';
import { useTableFilters } from 'hooks/useTableFilters';
import moment from 'moment';
import { QueryKeys } from 'types/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { ContentCopy } from '@mui/icons-material';

interface Props {
  columns: Column[];
  data: Site[];
  rows: number;
  loading: boolean;
  isDataLoading: boolean;
  isRefetching: boolean;
  isStale?: boolean;
  handleClick: () => void;
  modalToggler: () => void;
  renderRowSubComponent: FC<any>;
}

export const LOCAL_STORAGE_KEY_REFRESH = 'siteSummaryRefresh';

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

function TableComponent({ columns, data, isDataLoading, isRefetching, isStale, renderRowSubComponent }: Props) {
  const theme = useTheme();
  const router = useRouter();
  const mode = theme.palette.mode;
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const matchDownLG = useMediaQuery(theme.breakpoints.down('lg'));
  const matchDownXL = useMediaQuery(theme.breakpoints.down('xl'));
  const { filters, updateFilters } = useTableFilters('site-summary');
  const { user } = useAuthStore.getState();
  const { customers } = useCustomerStore.getState();
  const [selected, setSelected] = useState('all');
  const [selectedDlc, setSelectedDlc] = useState('all');
  const [siteModal, setSiteModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [filterExpand, setFilterExpand] = useState<boolean>(false);
  const createSiteAccessLog = useCreateSiteVisitLogs();
  const downloadReport = useDownloadSiteSummaryExport();
  const [selectedLink, setSelectedLink] = useState<boolean>(false);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setPageSize,
    setHiddenColumns,
    page,
    state: { expanded, hiddenColumns },
    allColumns,
    preGlobalFilteredRows
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: filters.perPage,
        hiddenColumns: columns
          .filter((col: Column<{}>) =>
            Array.isArray(filters.visibleColumn) && filters.visibleColumn.length > 0
              ? filters.visibleColumn.includes(col.accessor as string)
              : ['id', 'demandManagement', 'connections'].includes(col.accessor as string)
          )
          .map((col) => col.accessor) as string[]
      }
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
    setPageSize(filters.perPage || 10);
  }, [filters.perPage]);

  useEffect(() => {
    if (Array.isArray(hiddenColumns?.length) && hiddenColumns?.length > 0) {
      updateFilters({ visibleColumn: hiddenColumns as string[] });
    }
  }, [hiddenColumns]);

  // Sync selected state with filters.status
  useEffect(() => {
    if (filters.isLink === true) {
      setSelected('link');
      setSelectedLink(true);
    } else if (filters.status === 1) {
      setSelected('online');
      setSelectedLink(false);
    } else if (filters.status === 0) {
      setSelected('offline');
      setSelectedLink(false);
    } else if (filters.status === 4) {
      setSelected('inactive');
      setSelectedLink(false);
    } else {
      setSelected('all');
      setSelectedLink(false);
    }
  }, [filters.status, filters.isLink]);

  // Sync selectedDlc state with filters.dlcType
  useEffect(() => {
    if (filters.dlcType === DLC_TYPE.DLC1) {
      setSelectedDlc(DLC_TYPE.DLC1);
    } else if (filters.dlcType === DLC_TYPE.DLC2) {
      setSelectedDlc(DLC_TYPE.DLC2);
    } else if (filters.dlcType === DLC_TYPE.DLC3) {
      setSelectedDlc(DLC_TYPE.DLC3);
    } else {
      setSelectedDlc('all');
    }
  }, [filters.dlcType]);

  const headers: LabelKeyObject[] = [];
  allColumns.map((item) => {
    if (!hiddenColumns?.includes(item.id)) {
      headers.push({ label: item.Header as string, key: item.id });
    }
    return item;
  });

  const handleFilter = (key: string) => {
    setSelected(key);
    if (key === 'link') {
      updateFilters({
        status: null,
        isLink: true
      });
    } else {
      updateFilters({
        status:
          key === 'online' ? SiteStatus.ONLINE : key === 'offline' ? SiteStatus.OFFLINE : key === 'inactive' ? SiteStatus.INACTIVE : null,
        isLink: false
      });
    }
  };

  const handleDlcFilter = (key: string) => {
    setSelectedDlc(key);
    updateFilters({ dlcType: key === 'all' ? null : key });
  };

  const params: UseSiteParams = {
    search: filters.search,
    perPage: filters.perPage,
    organizationId: filters.organizationId,
    state: filters.state?.value as string,
    status: filters.status,
    sortBy: filters.sort,
    pageNumber: 1,
    dlcType: filters.dlcType,
    isLink: filters.isLink
  };

  const handleDownload = async () => {
    try {
      await downloadReport.mutateAsync({ payload: params });
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const buttons = [
    <Button
      key="all"
      onClick={() => handleFilter('all')}
      sx={{
        backgroundColor: selected === 'all' ? 'primary.light' : 'transparent',
        color: selected === 'all' ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selected === 'all' ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={selected === 'all' ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'}
      >
        All
      </Typography>
    </Button>,
    <Button
      key="online"
      onClick={() => handleFilter('online')}
      sx={{
        backgroundColor: selected === 'online' ? 'primary.light' : 'transparent',
        color: selected === 'online' ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selected === 'online' ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={selected === 'online' ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'}
      >
        Online
      </Typography>
    </Button>,
    <Button
      key="offline"
      onClick={() => handleFilter('offline')}
      sx={{
        backgroundColor: selected === 'offline' ? 'primary.light' : 'transparent',
        color: selected === 'offline' ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selected === 'offline' ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={selected === 'offline' ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'}
      >
        Offline
      </Typography>
    </Button>,
    <Button
      key="inactive"
      onClick={() => handleFilter('inactive')}
      sx={{
        backgroundColor: selected === 'inactive' ? 'primary.light' : 'transparent',
        color: selected === 'inactive' ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selected === 'inactive' ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={
          selected === 'inactive' ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'
        }
      >
        Inactive
      </Typography>
    </Button>,
    <Button
      key="link"
      onClick={() => handleFilter('link')}
      sx={{
        backgroundColor: selectedLink ? 'primary.light' : 'transparent',
        color: selectedLink ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selectedLink ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={selectedLink ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'}
      >
        Stale
      </Typography>
    </Button>
  ];

  const dlcButtons = [
    <Button
      key="all"
      onClick={() => handleDlcFilter('all')}
      sx={{
        backgroundColor: selectedDlc === 'all' ? 'primary.light' : 'transparent',
        color: selectedDlc === 'all' ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selectedDlc === 'all' ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={selectedDlc === 'all' ? (mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.common.black) : 'custom.main'}
      >
        All
      </Typography>
    </Button>,
    <Button
      key={DLC_TYPE.DLC1}
      onClick={() => handleDlcFilter(DLC_TYPE.DLC1)}
      sx={{
        backgroundColor: selectedDlc === DLC_TYPE.DLC1 ? 'primary.light' : 'transparent',
        color: selectedDlc === DLC_TYPE.DLC1 ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selectedDlc === DLC_TYPE.DLC1 ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={
          selectedDlc === DLC_TYPE.DLC1
            ? mode === ThemeMode.DARK
              ? theme.palette.common.white
              : theme.palette.common.black
            : 'custom.main'
        }
      >
        {DLC_TYPE.DLC1}
      </Typography>
    </Button>,
    <Button
      key={DLC_TYPE.DLC2}
      onClick={() => handleDlcFilter(DLC_TYPE.DLC2)}
      sx={{
        backgroundColor: selectedDlc === DLC_TYPE.DLC2 ? 'primary.light' : 'transparent',
        color: selectedDlc === DLC_TYPE.DLC2 ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selectedDlc === DLC_TYPE.DLC2 ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={
          selectedDlc === DLC_TYPE.DLC2
            ? mode === ThemeMode.DARK
              ? theme.palette.common.white
              : theme.palette.common.black
            : 'custom.main'
        }
      >
        {DLC_TYPE.DLC2}
      </Typography>
    </Button>,
    <Button
      key={DLC_TYPE.DLC3}
      onClick={() => handleDlcFilter(DLC_TYPE.DLC3)}
      sx={{
        backgroundColor: selectedDlc === DLC_TYPE.DLC3 ? 'primary.light' : 'transparent',
        color: selectedDlc === DLC_TYPE.DLC3 ? theme.palette.common.white : 'custom.main',
        '&:hover': {
          backgroundColor: selectedDlc === DLC_TYPE.DLC3 ? 'primary.dark' : 'transparent'
        }
      }}
    >
      <Typography
        color={
          selectedDlc === DLC_TYPE.DLC3
            ? mode === ThemeMode.DARK
              ? theme.palette.common.white
              : theme.palette.common.black
            : 'custom.main'
        }
      >
        {DLC_TYPE.DLC3}
      </Typography>
    </Button>
  ];

  const getStates = () => {
    const allStates = CountryISOCOdes.flatMap((code) =>
      State.getStatesOfCountry(code).map((state) => ({
        value: `${state.name} - ${state.isoCode}`,
        label: `${state.name}`,
        identifier: Countries[code as keyof typeof Countries]
      }))
    );

    allStates.push({
      value: 'PR',
      label: 'Puerto Rico',
      identifier: Countries['PR' as keyof typeof Countries]
    });

    allStates.sort((a, b) => a.label.localeCompare(b.label));

    return allStates as OptionType[];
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

  const setSelectedCustomer = (selected: string) => {
    if (user?.organization?.masterOrganization && Array.isArray(customers) && !isEmpty(selected)) {
      const selectedCustomer = customers?.find((customer: Customer) => selected === customer.id);

      if (selectedCustomer && !isEmpty(selectedCustomer)) {
        updateFilters({ organizationId: selectedCustomer.id });
      } else {
        updateFilters({ organizationId: null });
      }
    } else {
      updateFilters({ organizationId: null });
    }
  };

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownXS || matchDownSM || matchDownMD || matchDownLG ? 'column' : 'row'}
          spacing={2}
          justifyContent="space-between"
          sx={{ p: 3, pb: 0 }}
        >
          <FormModal loading={false} modalToggler={setSiteModal} open={siteModal} closeOnBackDropClick={false}>
            <SiteForm action={FormActions.ADD} closeModal={(value) => setSiteModal(value)} />
          </FormModal>
          <GlobalFilter
            globalFilter={filters.search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              if (e === '' || e?.trim() !== '') {
                updateFilters({ search: e });
              }
            }}
            placeholder="Search site"
          />
          <Stack
            alignItems="space-around"
            direction={matchDownXS || matchDownSM || matchDownMD || matchDownLG ? 'column' : 'row'}
            spacing={1.5}
          >
            {!matchDownXL && (
              <>
                <ButtonGroup
                  sx={{
                    height: '47px',
                    border: '1px solid primary.light',
                    '& .MuiButtonGroup-grouped': {
                      border: '1px solid',
                      borderColor: 'primary.light',
                      px: 1.2
                    }
                  }}
                >
                  {buttons}
                </ButtonGroup>
                <ButtonGroup
                  sx={{
                    height: '47px',
                    border: '1px solid primary.light',
                    '& .MuiButtonGroup-grouped': {
                      border: '1px solid',
                      borderColor: 'primary.light',
                      px: 1.2
                    }
                  }}
                >
                  {dlcButtons}
                </ButtonGroup>
                {user?.organization?.masterOrganization && (
                  <Autocomplete
                    fullWidth
                    id="zone"
                    value={customers && customers.find((org: Customer) => org.id === filters.organizationId)?.name}
                    options={getOrganizations()}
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
                      setSelectedCustomer(newValue?.id as string);
                    }}
                    renderInput={(params) => <TextField {...params} placeholder="Organization" />}
                  />
                )}
                <Autocomplete
                  fullWidth
                  id="state"
                  value={filters.state}
                  options={getStates().sort((a, b) => -b?.identifier?.localeCompare(a?.identifier))}
                  groupBy={(option) => option.identifier}
                  getOptionLabel={(option) => option.label}
                  onChange={(event, newValue) => {
                    updateFilters({ state: newValue });
                  }}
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
                  renderInput={(params) => <TextField {...params} placeholder="State" />}
                />
                <HidingSelect hiddenColumns={hiddenColumns!} setHiddenColumns={setHiddenColumns} allColumns={allColumns} />{' '}
              </>
            )}
            {matchDownXL && (
              <Tooltip title="Apply filters">
                <Filter
                  {...(filterExpand
                    ? { variant: 'Bold', color: mode === ThemeMode.DARK ? theme.palette.common.white : theme.palette.grey[700] }
                    : '')}
                  size={28}
                  style={{ color: mode === ThemeMode.DARK ? 'grey' : theme.palette.grey[700], cursor: 'pointer' }}
                  onClick={() => setFilterExpand(!filterExpand)}
                />
              </Tooltip>
            )}
            <Tooltip title="Download csv">
              <DocumentDownload size={28} style={{ color: 'gray', marginTop: 4, cursor: 'pointer' }} onClick={handleDownload} />
            </Tooltip>
            {/* <Tooltip arrow title="Refresh">
              <Refresh
                size={28}
                style={{
                  color: loading ? 'gray' : 'inherit',
                  marginTop: 4,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.5 : 1
                }}
                onClick={loading ? undefined : () => handleClick()}
              />
            </Tooltip> */}
            {user?.organization?.masterOrganization && (
              <Tooltip arrow title="Create Site">
                <AddCircle
                  size={28}
                  style={{ marginTop: 4, cursor: 'pointer' }}
                  onClick={() => {
                    setSiteModal(true);
                  }}
                />
              </Tooltip>
            )}
          </Stack>
        </Stack>
        {filterExpand && matchDownXL && (
          <Stack
            alignItems="center"
            direction={matchDownXS || matchDownSM || matchDownMD || matchDownLG ? 'column' : 'row'}
            spacing={2}
            justifyContent="start"
            sx={{ pl: 3, pb: 0 }}
          >
            <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD || matchDownLG ? 'column' : 'row'} spacing={2}>
              <>
                <ButtonGroup
                  sx={{
                    height: '47px',
                    border: '1px solid primary.light',
                    '& .MuiButtonGroup-grouped': {
                      border: '1px solid',
                      borderColor: 'primary.light'
                    }
                  }}
                >
                  {buttons}
                </ButtonGroup>
                <ButtonGroup
                  sx={{
                    height: '47px',
                    border: '1px solid primary.light',
                    '& .MuiButtonGroup-grouped': {
                      border: '1px solid',
                      borderColor: 'primary.light'
                    }
                  }}
                >
                  {dlcButtons}
                </ButtonGroup>
                {user?.organization?.masterOrganization && (
                  <Autocomplete
                    fullWidth
                    id="zone"
                    value={customers && customers.find((org: Customer) => org.id === filters.organizationId)?.name}
                    options={getOrganizations()}
                    sx={{
                      width: '170px',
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
                      setSelectedCustomer(newValue?.id as string);
                    }}
                    renderInput={(params) => <TextField {...params} placeholder="Organization" />}
                  />
                )}
                <Autocomplete
                  fullWidth
                  id="state"
                  value={filters.state}
                  options={getStates().sort((a, b) => -b?.identifier?.localeCompare(a?.identifier))}
                  groupBy={(option) => option.identifier}
                  getOptionLabel={(option) => option.label}
                  onChange={(event, newValue) => {
                    updateFilters({ state: newValue });
                  }}
                  sx={{
                    width: '170px',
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
                  renderInput={(params) => <TextField {...params} placeholder="State" />}
                />
                <SortingSelect
                  allColumns={allColumns}
                  setSortBy={(e) => {
                    if (e[0] && e[0].desc === false) {
                      updateFilters({ sort: e[0].id });
                    } else {
                      updateFilters({ sort: `-${e[0].id}` });
                    }
                  }}
                  sortBy={filters.sort ?? ''}
                  endAdornment={true}
                  btnFuntion={() => {
                    updateFilters({ sort: '' });
                  }}
                />
                <HidingSelect hiddenColumns={hiddenColumns!} setHiddenColumns={setHiddenColumns} allColumns={allColumns} />
              </>
            </Stack>
          </Stack>
        )}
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
            isStale={isStale ?? false}
            isRefetching={isRefetching}
            data={data}
            page={page}
            visibleColumns={allColumns}
            renderRowSubComponent={renderRowSubComponent}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={(e) => {
              updateFilters({ sort: e });
            }}
            prepareRow={prepareRow}
            frontendSort={false}
            handleOnRowClick={(e) => {
              if (!createSiteAccessLog.isPending) {
                updateFilters({ orgName: e?.organizationName || '' });
                user?.organization?.masterOrganization && createSiteAccessLog.mutateAsync(e?.hostName);
              }
              router.push(`${e?.hostName}/overview`);
            }}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const SiteSummary = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [site, setSite] = useState<any>(null);
  const [siteDeleteId, setSiteDeleteId] = useState<any>('');
  const [siteModal, setSiteModal] = useState<boolean>(false);
  const deleteSite = useDeleteSite();
  const { user } = useAuthStore.getState();
  const { customers } = useCustomerStore();
  const { filters, updateFilters } = useTableFilters('site-summary');
  const prevSearchRef = useRef<string | undefined>(undefined);
  const prevStatusRef = useRef<number | null>(null);
  const prevStateRef = useRef<OptionType | null>(null);
  const prevOrganizationRef = useRef<string | null>(null);
  const prevDlcTypeRef = useRef<string | null>(null);
  const prevIsLinkRef = useRef<boolean | null>(null);
  const deferredQuery = useDeferredValue(filters.search);

  const params: UseSiteParams = {
    pageNumber: (filters.pageNumber as number) ?? 1,
    perPage: filters.perPage ?? 10,
    sortBy: filters.sort,
    search: deferredQuery,
    organizationId: filters.organizationId ?? null,
    status: filters.status ?? null,
    state: (filters.state?.value as string) ?? null,
    dlcType: filters.dlcType ?? null,
    isLink: !filters.isLink ? null : filters.isLink
  };

  const { isLoading: loadingSites, isRefetching, isStale, data: data } = useGetSiteSummary(params);

  const getReadings = useGetReadings();

  const queryClient = useQueryClient();

  useEffect(() => {
    return () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.Site] });
    };
  }, []);

  useEffect(() => {
    if (!filters.pageNumber) {
      updateFilters({ pageNumber: 1 });
    }
    updateFilters({ visibleColumn: ['id', 'demandManagement', 'connections'] });
  }, []);

  // only trigger site refetch if previous search is not same as current search
  useEffect(() => {
    if (deferredQuery != prevSearchRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.status != prevStatusRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.state != prevStateRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.organizationId != prevOrganizationRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.dlcType != prevDlcTypeRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    if (filters.isLink != prevIsLinkRef.current) {
      updateFilters({ pageNumber: 1 });
    }
    prevSearchRef.current = deferredQuery;
    prevStatusRef.current = filters.status;
    prevStateRef.current = filters.state;
    prevOrganizationRef.current = filters.organizationId;
    prevDlcTypeRef.current = filters.dlcType;
    prevIsLinkRef.current = filters.isLink;
  }, [deferredQuery, filters.state, filters.status, filters.organizationId, filters.dlcType, filters.isLink]);

  useEffect(() => {
    if (data && data?.data.length > 0) {
      data.data.map((site: Site) => {
        if (Array.isArray(customers) && customers?.length > 0) {
          site.organizationName = customers.find((customer: Customer) => customer?.id === site.organizationId)?.name;
        } else if (!_.isEmpty(customers)) {
          site.organizationName = customers.name;
        }
      });
    }
  }, [customers, data]);

  const handleClick = async () => {
    setLoading(true);
    try {
      await getReadings.mutateAsync();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async (id: string) => {
    deleteSite.mutateAsync(id as string);
    setOpen(!open);
  };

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
          Header: () => (
            <Tooltip arrow title="Site Information">
              <div>Site Information</div>
            </Tooltip>
          ),
          accessor: 'nickName',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;

            const addressParts = [values.address1, values.address2, values.city];
            const stateCode = values.state?.split(' - ').pop();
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
                      <EllipsisText variant="h5" maxWidth="180px" text={values?.nickName} />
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
          Header: () => (
            <Tooltip arrow title="Status">
              <div>Status</div>
            </Tooltip>
          ),
          accessor: 'siteStatus',
          className: 'cell-center',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Site;
            const isMaster = !!user?.organization?.masterOrganization;
            const isDlc3 = values.dlcType === DLC_TYPE.DLC3;
            const targetUrl = isMaster ? values.netbirdDns : values.redirectUrl;
            const canNavigate = !isDlc3 && !!targetUrl;

            const handleStatusClick = (e: MouseEvent<HTMLDivElement>) => {
              e.stopPropagation();
              if (canNavigate) {
                window.open(targetUrl as string);
              }
            };

            const commonSx = { width: '100px', cursor: canNavigate ? 'pointer' : 'default' };
            let chip: React.ReactNode = null;

            if (values.dlcType === DLC_TYPE.DLC3) {
              if (values.siteStatus === 1) {
                chip = (
                  <Chip
                    color="success"
                    label={'ONLINE'}
                    size="medium"
                    sx={commonSx}
                    onClick={handleStatusClick}
                    variant={moment().diff(moment(values.timeStamp), 'minutes') > 30 ? 'outlined' : 'filled'}
                  />
                );
              } else if (values.siteStatus === 0) {
                chip = <Chip color="error" label={'OFFLINE'} size="medium" sx={commonSx} onClick={handleStatusClick} variant="filled" />;
              } else if (values.siteStatus === 3) {
                chip = <Chip color="primary" label={'PENDING'} size="medium" sx={commonSx} onClick={handleStatusClick} variant="filled" />;
              } else if (values.siteStatus === 4) {
                chip = (
                  <Chip color="warning" label={'INACTIVE'} size="medium" sx={commonSx} onClick={handleStatusClick} variant="outlined" />
                );
              }
            } else if (values.dlcType === DLC_TYPE.DLC2 || values.dlcType === DLC_TYPE.DLC1) {
              chip =
                values.siteStatus === 1 ? (
                  <Chip
                    icon={isMaster ? values.publicIpStatus ? <FlashSlash variant="Bold" /> : <Flash variant="Bold" /> : undefined}
                    color="success"
                    label={'ONLINE'}
                    size="medium"
                    sx={commonSx}
                    onClick={handleStatusClick}
                    variant={moment().diff(moment(values.timeStamp), 'minutes') > 30 ? 'outlined' : 'filled'}
                  />
                ) : values.siteStatus === 0 ? (
                  <Chip
                    icon={isMaster ? values.publicIpStatus ? <FlashSlash variant="Bold" /> : <Flash variant="Bold" /> : undefined}
                    color="error"
                    label={'OFFLINE'}
                    size="medium"
                    sx={commonSx}
                    onClick={handleStatusClick}
                    variant="filled"
                  />
                ) : values.siteStatus === 3 ? (
                  <Chip color="primary" label={'PENDING'} size="medium" sx={commonSx} onClick={handleStatusClick} variant="filled" />
                ) : values.siteStatus === 4 ? (
                  <Chip color="warning" label={'INACTIVE'} size="medium" sx={commonSx} onClick={handleStatusClick} variant="outlined" />
                ) : (
                  <Typography variant="subtitle1">-</Typography>
                );
            }

            const showPublicLogin = isMaster && !isDlc3 && !!values.redirectUrl;

            return chip ? (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0.5}>
                {chip}
                {showPublicLogin ? (
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Public login"
                  >
                    <IconButton
                      color="primary"
                      onClick={(e: MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation();
                        window.open(values.redirectUrl as string);
                      }}
                      sx={{ ml: 0.5 }}
                    >
                      <Login />
                    </IconButton>
                  </Tooltip>
                ) : (
                  <IconButton sx={{ ml: 0.5, visibility: 'hidden' }}>
                    <Login />
                  </IconButton>
                )}
              </Stack>
            ) : (
              <Typography variant="subtitle1">-</Typography>
            );
          }
        },
        {
          id: 'offline',
          title: 'Offline',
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
                variant={
                  values.tstatOfflineUnitCount &&
                  values.tstatOfflineUnitCount > 0 &&
                  values.tstatOfflineUnitCount === parseInt(values.offline)
                    ? 'outlined'
                    : 'filled'
                }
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
          Header: () => (
            <Tooltip arrow title="Greater Than 5">
              <div>{'Critical'}</div>
            </Tooltip>
          ),
          accessor: 'greater5',
          className: 'cell-center',
          Cell: ({ value, row }: { value: number; row: Row }) => {
            const values = row.original as Site;
            return value ? (
              <Chip
                color={value == 0 ? 'default' : 'error'}
                label={<Typography variant="subtitle1">{value}</Typography>}
                size="small"
                sx={{ width: '30px' }}
                variant={
                  values.g5OfflineUnitCount && values.g5OfflineUnitCount > 0 && values.g5OfflineUnitCount === value ? 'outlined' : 'filled'
                }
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
        },
        {
          id: 'demandManagement',
          title: 'D M',
          Header: () => (
            <Tooltip arrow title="Demand Management">
              <div>D M</div>
            </Tooltip>
          ),
          accessor: 'demandManagement',
          className: 'cell-center',
          Cell: () => {
            return '-';
          }
        },
        {
          id: 'actions',
          title: 'Actions',
          Header: () => (
            <Tooltip arrow title="Actions">
              <div>Actions</div>
            </Tooltip>
          ),
          disableSortBy: true,
          className: 'cell-center',
          disableGlobalFilter: true,
          Cell: ({ row }: { row: Row }) => {
            const collapseIcon = row.isExpanded ? <Add style={{ color: theme.palette.error.main, transform: 'rotate(45deg)' }} /> : <Eye />;
            const values = row.original as Site;
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <Tooltip
                  componentsProps={{
                    tooltip: {
                      sx: {
                        backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                        opacity: 0.9
                      }
                    }
                  }}
                  title="View"
                >
                  <IconButton
                    color="secondary"
                    onClick={(e: MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      row.toggleRowExpanded();
                    }}
                  >
                    {collapseIcon}
                  </IconButton>
                </Tooltip>
                {user?.organization?.masterOrganization && (
                  <>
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
                          setSite(row.original);
                          setSiteModal(true);
                        }}
                      >
                        <Edit />
                      </IconButton>
                    </Tooltip>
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
                          setSite(row.original);
                          setSiteDeleteId(values.id);
                        }}
                      >
                        <Trash />
                      </IconButton>
                    </Tooltip>{' '}
                  </>
                )}
              </Stack>
            );
          }
        }
      ],
    [theme]
  );

  const renderRowSubComponent = useCallback(
    ({ row }: { row: Row<{}> }) => <SiteView data={data?.data[Number(row.id)] as Site} />,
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
                handleClick={handleClick}
                isDataLoading={loadingSites}
                isStale={isStale}
                isRefetching={isRefetching}
                loading={loading}
                modalToggler={() => {
                  setSiteModal(true);
                  setSite(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={data?.meta.total}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                handleClick={handleClick}
                isDataLoading={loadingSites}
                isStale={isStale}
                isRefetching={isRefetching}
                loading={loading}
                modalToggler={() => {
                  setSiteModal(true);
                  setSite(null);
                }}
                renderRowSubComponent={renderRowSubComponent}
                rows={0}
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
        {site && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete(siteDeleteId)}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={`Are you sure you want to delete ${site?.hostName}?`}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this site will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
        <FormModal loading={false} modalToggler={setSiteModal} open={siteModal} closeOnBackDropClick={false}>
          {' '}
          <SiteForm action={FormActions.EDIT} closeModal={(value) => setSiteModal(value)} site={site} />
        </FormModal>
      </MainCard>
    </CustomCan>
  );
};

export default SiteSummary;
