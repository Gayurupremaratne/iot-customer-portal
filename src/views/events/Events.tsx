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
import { FormActions } from 'types/common';
import { AddCircle, Edit, Trash } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import { useParams } from 'next/navigation';
import { Event, EventParams } from 'types/events';
import EventForm from 'sections/event/Event-Form';
import { useDeleteEvent, UseGetEvents } from 'hooks/events/events';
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
  data: Event[];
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
            <EventForm action={FormActions.ADD} closeModal={(value) => setModal(value)} />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={search}
            placeholder="Search by event name"
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
          />
          <Stack direction="row" justifyContent="space-between" sx={{ p: 3, pb: 0 }}>
            <CustomCan a={Subjects.EVENT} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  setModal(true);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Add Event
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

const Events = () => {
  const params = useParams();
  const { id } = params;
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [open, setOpen] = useState<boolean>(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState('');

  const param: EventParams = {
    pageNumber: currentPage,
    perPage: perPage,
    search: search,
    sortBy: sortBy,
    hostname: id as string
  };

  const { isLoading: loadingHolidays, data: data, refetch: getEventRefetch } = UseGetEvents(id as string, param);

  useEffect(() => {
    getEventRefetch();
  }, [sortBy]);

  const DeleteEvent = useDeleteEvent();

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async () => {
    DeleteEvent.mutateAsync(event?.id as string);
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
          Header: 'Event Name',
          accessor: 'description'
        },
        {
          Header: 'Start Date',
          accessor: 'startDate',

          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Event;
            const date = new Date(values?.DLC3EventsRecurrencePattern?.startDate as string);
            return values?.DLC3EventsRecurrencePattern?.startDate ? (
              <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Start At',
          accessor: 'startAt',

          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Event;

            return values?.DLC3EventsRecurrencePattern?.startAt ? (
              <Typography variant="subtitle1">{values?.DLC3EventsRecurrencePattern?.startAt}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'End Date',
          accessor: 'endDate',

          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Event;
            const date = new Date(values?.DLC3EventsRecurrencePattern?.endDate as string);
            return values?.DLC3EventsRecurrencePattern?.endDate ? (
              <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'End At',
          accessor: 'endAt',

          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Event;

            return values?.DLC3EventsRecurrencePattern?.endAt ? (
              <Typography variant="subtitle1">{values?.DLC3EventsRecurrencePattern?.endAt}</Typography>
            ) : (
              '-'
            );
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
          Cell: ({ row }: { row: Row<Event> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.EVENT} I={Actions.update} isForbidden={false}>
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

                        setEvent(row.original);
                        setModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.EVENT} I={Actions.delete} isForbidden={false}>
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
                        setEvent(row.original);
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
    <CustomCan a={Subjects.EVENT} I={Actions.read} isForbidden={true}>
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
                  setEvent(null);
                }}
                rows={data?.meta?.total}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => {
                  setSearch(e);
                  setCurrentPage(1);
                }}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                perPage={perPage}
                isDataLoading={false}
                modalToggler={() => {
                  setModal(true);
                  setEvent(null);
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
        {event && (
          <>
            <AlertDeleteModal
              buttonFunction={() => handleDelete()}
              handleClose={handleClose}
              icon={<Trash />}
              headerText={`Are you sure you want to delete ${event.description}?`}
              open={open}
              subText={'You cannot undo this action. All text and information associated with this event will be permanently deleted.'}
              primaryBtnText={'Delete'}
            />
            <FormModal loading={false} modalToggler={setModal} open={modal} closeOnBackDropClick={false}>
              <EventForm action={FormActions.EDIT} closeModal={(value) => setModal(value)} event={event} />
            </FormModal>
          </>
        )}
      </MainCard>
    </CustomCan>
  );
};

export default Events;
