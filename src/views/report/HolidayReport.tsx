'use client';

import { MainCard } from '@components/MainCard';
import ReactTable from '@components/ReactTable';
import ScrollX from '@components/ScrollX';
import {
  CircularProgress,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  TableRow,
  styled,
  useMediaQuery,
  useTheme
} from '@mui/material';
import { TablePagination } from '@components/third-party';
import { Box, Grid, Stack, Typography } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Column,
  SortingRule,
  useTable,
  useGlobalFilter,
  useFilters,
  useSortBy,
  useExpanded,
  usePagination,
  useRowSelect,
  Row
} from 'react-table';
import { renderFilterTypes } from 'utils/react-table';
import { StyledGridOverlay } from '@components/third-party';
import { useGetHolidayReportData } from 'hooks/report/report';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { DropDownProps } from 'types/common';
import { useCommonStore } from 'store/common';
import { useParams } from 'next/navigation';
import { Holiday } from 'types/holiday';
import _ from 'lodash';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import NotSupportedPage from 'views/maintenance/NotSupported';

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
  data: Holiday[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  setSearchToProps: (index: string) => void;
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  setPeriodToProps: (index: string) => void;
}

function TableComponent({ columns, data, perPage, isDataLoading, setSortByToProps, setPeriodToProps }: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [sortBy, _setSortBy] = useState<SortingRule<{}>>({ id: 'unit', desc: false });

  const filterTypes = useMemo(() => renderFilterTypes, []);
  const options: DropDownProps[] = [
    { value: 'all', label: 'All Holidays' },
    { value: 'future', label: 'Future Holidays' }
  ];

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    setPageSize,
    visibleColumns,
    renderRowSubComponent,
    page,
    state: { expanded }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: 10,
        sortBy: [sortBy],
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
    if (perPage && perPage > 0) {
      setPageSize(perPage);
    }
  }, [perPage]);

  useEffect(() => {
    if (matchDownSM) {
      setHiddenColumns(['id']);
    } else {
      setHiddenColumns(['id']);
    }
    // eslint-disable-next-line
  }, [matchDownSM]);

  return (
    <>
      <Stack spacing={4} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 3, pb: 0 }}
        >
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Select
              displayEmpty
              id="type"
              sx={{ width: '190px', height: '47px' }}
              onChange={(event: SelectChangeEvent<string>) => setPeriodToProps(event.target.value)}
              renderValue={(selected) => {
                if (!selected) {
                  return <Typography color="#9E9E9E">Filter By Holiday Type</Typography>;
                }
                return capitalizeFirstLetter(selected);
              }}
            >
              {options.map((column: DropDownProps) => (
                <MenuItem key={column.value} value={column.value}>
                  <ListItemText primary={column.label} />
                </MenuItem>
              ))}
            </Select>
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
            renderRowSubComponent={renderRowSubComponent}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={setSortByToProps}
            prepareRow={prepareRow}
            frontendSort={true}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const HolidayReportView = () => {
  const [period, setPeriod] = useState('all');
  const param = useParams();
  const { id } = param;
  const { isDlc2 } = useCommonStore();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);

  const params = {
    pageNumber: currentPage,
    perPage: perPage,
    period: period
  };
  const {
    data: holidayData,
    isRefetching: isHholidayDataLoading,
    isStale: isUnitStale,
    isFetching,
    refetch: reportRefetch
  } = useGetHolidayReportData(params, id as string);

  const theme = useTheme();

  useEffect(() => {
    reportRefetch();
  }, [perPage, currentPage]);

  useEffect(() => {
    reportRefetch();
  }, [currentPage]);

  const columns = React.useMemo(
    () => [
      {
        Header: 'Actual Date',
        accessor: 'actual_date',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack>
              {values.actual_date ? <Typography variant="subtitle1">{formatDateTime(values.actual_date, 'datetime')}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Description',
        accessor: 'description',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack>
              {values.description ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.description)}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Holiday Pattern',
        accessor: 'pattern',
        Cell: ({ row }: { row: Row }) => {
          const { values } = row;
          return (
            <Stack>{values.description ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.pattern)}</Typography> : '-'}</Stack>
          );
        }
      }
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  if (isHholidayDataLoading && !isUnitStale) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <CustomCan a={Subjects.REPORT_HOLIDAY} I={Actions.read} isForbidden={false}>
      {isDlc2 ? (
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
              {holidayData?.data ? (
                <TableComponent
                  columns={columns}
                  data={holidayData?.data}
                  handleClick={() => {}}
                  isDataLoading={isHholidayDataLoading || isFetching}
                  loading={false}
                  rows={holidayData?.meta?.total as number}
                  setSearchToProps={() => {}}
                  setSortByToProps={() => {}}
                  setPerPageToProps={(e) => setPerPage(e)}
                  setPeriodToProps={(e) => setPeriod(e)}
                  perPage={perPage}
                />
              ) : (
                <TableComponent
                  columns={columns}
                  data={[]}
                  handleClick={() => {}}
                  isDataLoading={false}
                  loading={false}
                  rows={10}
                  setSearchToProps={() => {}}
                  setSortByToProps={() => {}}
                  setPerPageToProps={(e) => setPerPage(e)}
                  setPeriodToProps={(e) => setPeriod(e)}
                  perPage={0}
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
                    rows={holidayData?.meta?.total as number}
                    setPageSize={(e) => {
                      setPerPage(e);
                    }}
                    totalItems={holidayData?.meta?.total as number}
                  />
                </Grid>
              </TableRow>
            </Stack>
          </Grid>
        </MainCard>
      ) : (
        <NotSupportedPage />
      )}
    </CustomCan>
  );
};
export default HolidayReportView;
