'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';

import { Stack, TableRow, Typography, Grid, useMediaQuery, styled, useTheme, Tooltip, Chip } from '@mui/material';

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
import { Edit, Trash, DocumentDownload } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { User } from 'types/user';
import UserForm from 'sections/user/form/UserForm';
import { useDeleteUser, useGetUser, useDownloadUsers } from 'hooks/user/user';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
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
  data: User[];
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
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const [userModal, setUserModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [search, setSearch] = useState('');
  const { mutate: downloadUsers, isPending: isDownloading } = useDownloadUsers();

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
          direction={matchDownSM ? 'column' : 'row'}
          justifyContent="space-between"
          spacing={1}
          sx={{ p: 3, pb: 0 }}
        >
          <FormModal loading={false} modalToggler={setUserModal} open={userModal} closeOnBackDropClick={false}>
            <UserForm action={FormActions.ADD} closeModal={(value) => setUserModal(value)} />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={search}
            preGlobalFilteredRows={preGlobalFilteredRows}
            placeholder="Search by name"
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
                  downloadUsers(undefined, {
                    onSuccess: (response) => {
                      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                      saveAs(blob, 'users.xlsx');
                    },
                    onError: () => {}
                  })
                }
                disabled={isDownloading}
              >
                <DocumentDownload style={{ width: '100%', height: '100%' }} color="#9e9e9e" />
              </IconButton>
            </Tooltip>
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

const Users = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [user, setUser] = useState<any>(null);
  const [userDeleteId, setUserDeleteId] = useState<any>('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('firstName');
  const [userModal, setUserModal] = useState<boolean>(false);
  const deleteUser = useDeleteUser();
  const [refetchOnPageChange, setRefetchOnPageChange] = useState<boolean>(false);

  const params: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    search: search
  };

  const { isLoading: loadingUsers, data: data, refetch: userRefetch } = useGetUser(params);

  useEffect(() => {
    userRefetch();
  }, [perPage, search, sortBy]);

  useEffect(() => {
    if (refetchOnPageChange) {
      userRefetch();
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

  const handleDelete = async (id: string, email: string) => {
    const data = {
      email: email
    };
    deleteUser.mutateAsync({ id, payload: data });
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
          Header: 'First Name',
          accessor: 'firstName'
        },
        {
          Header: 'Last Name',
          accessor: 'lastName'
        },
        {
          Header: 'Role',
          accessor: 'role',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;

            return values.role ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.role.name)}</Typography> : '-';
          }
        },
        {
          Header: 'Organization',
          accessor: 'organization',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.organization?.name ? (
              <Typography variant="subtitle1">{capitalizeFirstLetter(values.organization.name)}</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Status',
          accessor: 'status',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            let iconColor: 'success' | 'error' | 'primary' = 'primary';
            let statusText;

            if (values.status === 'ACTIVE') {
              iconColor = 'success';
              statusText = 'Active';
            } else if (values.status === 'DISABLED') {
              iconColor = 'error';
              statusText = 'Disabled';
            }

            return <Chip color={iconColor} label={statusText} size="medium" sx={{ width: '80px' }} variant="filled" />;
          }
        },
        {
          Header: 'Created on',
          accessor: 'createdAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;

            return values.createdAt ? <Typography variant="subtitle1">{formatDateTime(values.createdAt, 'datetime')}</Typography> : '-';
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<User | {}> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.USER} I={Actions.update} isForbidden={false}>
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

                        setUser(row.original);
                        setUserModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.USER} I={Actions.delete} isForbidden={false}>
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
                        setUser(row.original);
                        setUserDeleteId(row.values.id);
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
    <CustomCan a={Subjects.USER} I={Actions.read} isForbidden={true}>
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
                handleClick={handleClick}
                isDataLoading={loadingUsers}
                loading={loading}
                modalToggler={() => {
                  setUserModal(true);
                  setUser(null);
                }}
                rows={data?.meta?.total}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => {
                  setRefetchOnPageChange(false);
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
                handleClick={handleClick}
                isDataLoading={loadingUsers}
                loading={loading}
                modalToggler={() => {
                  setUserModal(true);
                  setUser(null);
                }}
                rows={0}
                setPerPageToProps={(e) => setPerPage(e)}
                setSearchToProps={(e) => setSearch(e)}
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
                    setRefetchOnPageChange(true);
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
        {user && (
          <>
            <AlertDeleteModal
              buttonFunction={() => handleDelete(userDeleteId, user.email)}
              handleClose={handleClose}
              icon={<Trash />}
              headerText={`Are you sure you want to delete ${user.firstName} ${user.lastName}?`}
              open={open}
              subText={'You cannot undo this action. All text and information associated with this user will be permanently deleted.'}
              primaryBtnText={'Delete'}
            />
            <FormModal loading={false} modalToggler={setUserModal} open={userModal} closeOnBackDropClick={false}>
              <UserForm action={FormActions.EDIT} closeModal={(value) => setUserModal(value)} user={user} />
            </FormModal>
          </>
        )}
      </MainCard>
    </CustomCan>
  );
};

export default Users;
