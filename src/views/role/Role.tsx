'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';

import { Stack, TableRow, Grid, useMediaQuery, styled, useTheme, Button, Tooltip, Typography } from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import { TablePagination } from '@components/third-party';
import ScrollX from '@components/ScrollX';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { UseParams } from 'types/common';
import { AddCircle, Edit, Trash, DocumentDownload } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { Role } from 'types/role';
import { useDeleteRole, useGetRole, useDownloadRoles } from 'hooks/role/role';
import { useRouter } from 'next/navigation';
import _ from 'lodash';
import { reservedRoles } from 'types/user';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import { routes } from 'types/routes';
import { capitalizeFirstLetter } from 'utils/formatter';
import { saveAs } from 'file-saver';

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
  data: Role[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  handleClick: () => void;
  modalToggler: () => void;
  renderRowSubComponent?: FC<any>;
  setSearchToProps: (index: string) => void;
  setSortByToProps: (index: string) => void;
}

function TableComponent({ columns, data, isDataLoading, perPage, setSearchToProps, setSortByToProps }: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { mutate: downloadRoles, isPending: isDownloading } = useDownloadRoles();

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setPageSize,
    setHiddenColumns,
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
          direction={matchDownSM ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 3, pb: 0 }}
        >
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
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <Tooltip title="Download csv">
              <IconButton
                color="primary"
                sx={{ width: 45, height: 45 }}
                onClick={() =>
                  downloadRoles(undefined, {
                    onSuccess: (response) => {
                      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                      saveAs(blob, 'roles.xlsx');
                    },
                    onError: () => {}
                  })
                }
                disabled={isDownloading}
              >
                <DocumentDownload style={{ width: '100%', height: '100%' }} color="#9e9e9e" />
              </IconButton>
            </Tooltip>
            <CustomCan a={Subjects.ROLE} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  router.push(routes.ADD_ROLE);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Add Role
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

const Roles = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [role, setRole] = useState<any>(null);
  const [roleDeleteId, setRoleDeleteId] = useState<number>();
  const deleteRole = useDeleteRole();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [search, setSearch] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string | null>('name');
  const [refetchOnPageChange, setRefetchOnPageChange] = useState<boolean>(false);

  const params: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    search: search
  };

  const { isLoading: loadingRoles, data: data, refetch: roleRefetch } = useGetRole(params);

  useEffect(() => {
    roleRefetch();
  }, [perPage, sortBy, search]);

  useEffect(() => {
    if (refetchOnPageChange) {
      roleRefetch();
      setRefetchOnPageChange(false);
    }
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

  const handleDelete = async (id: number) => {
    deleteRole.mutateAsync(id);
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
          Header: 'Name',
          accessor: 'name',
          className: 'cell-left',
          Cell: ({ row }: { row: Row<Role | {}> }) => {
            const { values } = row;
            return (
              <Stack width={'500px'} alignItems="left" direction="row" spacing={0}>
                {values.name ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.name)}</Typography> : '-'}
              </Stack>
            );
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Role;
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                {!reservedRoles.includes(values.name) && (
                  <>
                    <CustomCan a={Subjects.ROLE} I={Actions.update} isForbidden={false}>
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
                            setRole(values);
                            router.push(`role/${values.id}`);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    </CustomCan>
                    <CustomCan a={Subjects.ROLE} I={Actions.delete} isForbidden={false}>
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
                            setRole(values);
                            setRoleDeleteId(row.values.id);
                          }}
                        >
                          <Trash />
                        </IconButton>
                      </Tooltip>
                    </CustomCan>
                  </>
                )}
              </Stack>
            );
          }
        }
      ] as Column[],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <CustomCan a={Subjects.ROLE} I={Actions.read} isForbidden={true}>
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
                isDataLoading={loadingRoles}
                loading={loading}
                modalToggler={() => {
                  setRole(null);
                }}
                setSearchToProps={(e) => {
                  setRefetchOnPageChange(false);
                  setSearch(e);
                  setCurrentPage(1);
                }}
                setSortByToProps={(e) => setSortBy(e)}
                rows={data?.meta.total}
                perPage={perPage}
              />
            ) : (
              <TableComponent
                columns={columns}
                data={[]}
                handleClick={handleClick}
                isDataLoading={loadingRoles}
                loading={loading}
                modalToggler={() => {
                  setRole(null);
                }}
                rows={0}
                perPage={perPage}
                setSearchToProps={() => {}}
                setSortByToProps={() => {}}
              />
            )}
          </TableWrapper>
          <Stack sx={{ mt: 'auto' }}>
            <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' } }}>
              <Grid sx={{ p: 4, py: 3 }}>
                <TablePagination
                  gotoPage={(e) => {
                    setRefetchOnPageChange(true);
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
        {role && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete(Number(roleDeleteId))}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={`Are you sure you want to delete ${role.name}?`}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this role will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
      </MainCard>
    </CustomCan>
  );
};

export default Roles;
