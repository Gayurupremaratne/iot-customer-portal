'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';

import { Stack, TableRow, Typography, Grid, useMediaQuery, styled, useTheme, Tooltip, Button } from '@mui/material';

// THIRD - PARTY
import {
  Column,
  useExpanded,
  useFilters,
  useGlobalFilter,
  usePagination,
  useResizeColumns,
  useRowSelect,
  useSortBy,
  useTable,
  Row
} from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import { TablePagination } from '@components/third-party';
import FormModal from '@components/FormModal';
import ScrollX from '@components/ScrollX';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { FormActions, UseParams } from 'types/common';
import { AddCircle, ArrowLeft, Edit, Trash } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import HolidayForm from 'sections/holiday/holiday-form/Holiday-Form';
import { useParams, useRouter } from 'next/navigation';
import { useDeleteHoliday, useGetHolidays } from 'hooks/holiday-template/holidayTemplate';
import { Holiday } from 'types/holidayTemplate';
import { Fab } from '@mui/material';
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
  data: Holiday[];
  rows: number;
  perPage: number;
  isDataLoading: boolean;
  setSearchToProps: (index: string) => void;
  setSortByToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  modalToggler: () => void;
  renderRowSubComponent?: FC<any>;
}

function TableComponent({ columns, data, perPage, isDataLoading, setSortByToProps, setSearchToProps }: Props) {
  const theme = useTheme();
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const [modal, setModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [search, setSearch] = useState('');

  const defaultColumn = useMemo(
    () => ({
      minWidth: 400,
      width: 900,
      maxWidth: 1000
    }),
    []
  );

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    setPageSize,
    visibleColumns,
    page,
    state: { expanded },
    preGlobalFilteredRows
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: {
        pageSize: perPage,
        hiddenColumns: ['id']
      },
      defaultColumn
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
    setPageSize(perPage);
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
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'}
          spacing={2}
          justifyContent="space-between"
          sx={{ p: 3, pb: 0 }}
        >
          <FormModal loading={false} modalToggler={setModal} open={modal} closeOnBackDropClick={false}>
            <HolidayForm action={FormActions.ADD} closeModal={(value) => setModal(value)} />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={search}
            placeholder="Search by name"
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
          />
          <Stack direction="row" justifyContent="space-between" sx={{ p: 3, pb: 0 }}>
            <CustomCan a={Subjects.DLC3_HOLIDAY} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  setModal(true);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Add Holiday
              </Button>
            </CustomCan>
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
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const Holidays = () => {
  const params = useParams();
  const router = useRouter();
  const { id, name } = params;
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [open, setOpen] = useState<boolean>(false);
  const [holiday, setHoliday] = useState<Holiday | null>(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<boolean>(false);

  const param: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    search: search
  };

  const { isLoading: loadingHolidays, data: data } = useGetHolidays(id as string, param);

  const DeleteHoliday = useDeleteHoliday();

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async () => {
    DeleteHoliday.mutateAsync(holiday?.id as string);
    setOpen(!open);
  };

  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'id',
          accessor: 'id',
          disableSortBy: true
        },
        {
          Header: 'Description',
          accessor: 'description',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Holiday;
            return values?.description ? (
              <Typography variant="subtitle1" noWrap>
                {values?.description}
              </Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Start Date',
          accessor: 'startDate',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Holiday;
            const date = new Date(values?.recurrencePattern?.startDate as string);
            return values?.recurrencePattern?.startDate ? <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography> : '-';
          }
        },
        {
          Header: 'End Date',
          accessor: 'endDate',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Holiday;
            const date = new Date(values?.recurrencePattern?.endDate as string);
            return values?.recurrencePattern?.endDate ? <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography> : '-';
          }
        },
        {
          Header: 'Date Created',
          accessor: 'createdAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            const date = new Date(values.createdAt as string);
            return values.createdAt ? <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography> : '-';
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Holiday> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.DLC3_HOLIDAY} I={Actions.update} isForbidden={false}>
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

                        setHoliday(row.original);
                        setModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.DLC3_HOLIDAY} I={Actions.delete} isForbidden={false}>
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
                        setHoliday(row.original);
                      }}
                    >
                      <Trash />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
              </Stack>
            );
          }
        }
      ] as Column[],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.DLC3_HOLIDAY} I={Actions.read} isForbidden={true}>
      <Stack direction={'row'} margin={2} spacing={2} alignItems="center">
        <Fab
          color="primary"
          aria-label="Back"
          size="small"
          onClick={() => {
            router.replace('/holiday');
          }}
        >
          <ArrowLeft style={{ fontSize: '1.3rem' }} />
        </Fab>
        <Typography variant="h3">{decodeURIComponent(name as string)}</Typography>
      </Stack>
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
                perPage={perPage}
                isDataLoading={loadingHolidays}
                modalToggler={() => {
                  setModal(true);
                  setHoliday(null);
                }}
                rows={data?.meta?.total}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => {
                  setSearch(e);
                  setCurrentPage(1);
                }}
                setSortByToProps={() => {}}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                perPage={perPage}
                isDataLoading={false}
                modalToggler={() => {
                  setModal(true);
                  setHoliday(null);
                }}
                rows={0}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => setSearch(e)}
                setSortByToProps={() => {}}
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
        {holiday && (
          <>
            <AlertDeleteModal
              buttonFunction={() => handleDelete()}
              handleClose={handleClose}
              icon={<Trash />}
              headerText={`Are you sure you want to delete ${holiday.description}?`}
              open={open}
              subText={'You cannot undo this action. All text and information associated with this holiday will be permanently deleted.'}
              primaryBtnText={'Delete'}
            />
            <FormModal loading={false} modalToggler={setModal} open={modal} closeOnBackDropClick={false}>
              <HolidayForm action={FormActions.EDIT} closeModal={(value) => setModal(value)} holiday={holiday} />
            </FormModal>
          </>
        )}
      </MainCard>
    </CustomCan>
  );
};

export default Holidays;
