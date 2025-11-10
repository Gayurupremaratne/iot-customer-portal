'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';

import { Stack, Grid, useMediaQuery, styled, useTheme, Button, Tooltip, Typography, TableRow } from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import FormModal from '@components/FormModal';
import ScrollX from '@components/ScrollX';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { FormActions } from 'types/common';
import { AddCircle, Edit, Trash } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { useDeleteZone, useGetZone } from 'hooks/zone/zone';
import { Zone, ZoneParams } from 'types/zone';
import ZoneForm from 'sections/zone/ZoneForm';
import _ from 'lodash';
import { TablePagination } from '@components/third-party';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { useParams } from 'next/navigation';
import { capitalizeFirstLetter } from 'utils/formatter';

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
  data: Zone[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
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
  const [zoneModal, setZoneModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [search, setSearch] = useState('');

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setHiddenColumns,
    setPageSize,
    visibleColumns,
    preGlobalFilteredRows,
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
    if (matchDownSM) {
      setHiddenColumns(['id']);
    } else {
      setHiddenColumns(['id']);
    }
    // eslint-disable-next-line
  }, [matchDownSM]);

  useEffect(() => {
    setPageSize(perPage);
  }, [perPage]);

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack
          alignItems="center"
          direction={matchDownSM ? 'column' : 'row'}
          spacing={2}
          sx={{ p: 3, pb: 0 }}
          justifyContent="space-between"
        >
          <FormModal loading={false} modalToggler={setZoneModal} open={zoneModal} closeOnBackDropClick={false}>
            <ZoneForm action={FormActions.ADD} closeModal={(value) => setZoneModal(value)} />
          </FormModal>
          <GlobalFilter
            globalFilter={search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
            placeholder="Search by zone name"
          />

          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={2}>
            <CustomCan a={Subjects.ZONE} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  setZoneModal(true);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Add Zone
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

const Zones = () => {
  const theme = useTheme();
  const params = useParams();
  const { id } = params;
  const mode = theme.palette.mode;
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [zone, setZone] = useState<any>(null);
  const [zoneDeleteId, setZoneDeleteId] = useState<any>('');
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [zoneModal, setZoneModal] = useState<boolean>(false);
  const deleteZone = useDeleteZone();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [search, setSearch] = useState<string | null>(null);

  const zoneParams: ZoneParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    zoneName: search,
    hostName: id as string
  };

  const { isLoading: loadingZones, data: data, refetch: zoneRefetch, isFetching } = useGetZone(zoneParams);

  useEffect(() => {
    zoneRefetch();
  }, [sortBy, search, perPage]);

  useEffect(() => {
    zoneRefetch();
  }, [currentPage]);

  const handleClick = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 5000);
  };

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async (id: string) => {
    deleteZone.mutateAsync(id as string);
    setOpen(!open);
  };

  const columns = React.useMemo(
    () => [
      {
        Header: 'id',
        accessor: 'id'
      },
      {
        Header: 'Name',
        accessor: 'name',
        className: 'cell-left',
        Cell: ({ row }: { row: Row<Zone> }) => {
          const { values } = row;
          return (
            <Stack width={'400px'} alignItems="left" direction="row" spacing={0}>
              {values.name ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.name)}</Typography> : '-'}
            </Stack>
          );
        }
      },
      {
        Header: 'Actions',
        disableSortBy: true,
        className: 'cell-center',
        Cell: ({ row }: { row: Row<Zone> }) => {
          return (
            <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
              <CustomCan a={Subjects.ZONE} I={Actions.update} isForbidden={false}>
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
                      setZone(row.original);
                      setZoneModal(true);
                    }}
                  >
                    <Edit />
                  </IconButton>
                </Tooltip>
              </CustomCan>
              <CustomCan a={Subjects.ZONE} I={Actions.delete} isForbidden={false}>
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
                      setZone(row.original);
                      setZoneDeleteId(row.values.id);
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
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.ZONE} I={Actions.read} isForbidden={true}>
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
                perPage={perPage}
                handleClick={handleClick}
                isDataLoading={loadingZones || isFetching}
                loading={loading}
                modalToggler={() => {
                  setZoneModal(true);
                  setZone(null);
                }}
                rows={10}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => setSearch(e)}
                setSortByToProps={(e) => {
                  setSortBy(e);
                }}
              />
            ) : (
              <TableComponent
                columns={columns as Column[]}
                data={[]}
                perPage={perPage}
                handleClick={handleClick}
                isDataLoading={loadingZones}
                loading={loading}
                modalToggler={() => {
                  setZoneModal(true);
                  setZone(null);
                }}
                rows={0}
                setPerPageToProps={() => {}}
                setSearchToProps={() => {}}
                setSortByToProps={(e) => {
                  setSortBy(e);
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
        {zone && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete(zoneDeleteId)}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={`Are you sure you want to delete ${zone.name}?`}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this zone will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
        <FormModal loading={false} modalToggler={setZoneModal} open={zoneModal} closeOnBackDropClick={false}>
          <ZoneForm action={FormActions.EDIT} closeModal={(value) => setZoneModal(value)} zone={zone} />
        </FormModal>
      </MainCard>
    </CustomCan>
  );
};

export default Zones;
