'use client';

import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';

import { Stack, TableRow, Typography, Grid, useMediaQuery, styled, useTheme, Button, Tooltip, IconButton } from '@mui/material';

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
import { AddCircle, DirectboxSend, Trash, DocumentDownload } from 'iconsax-react';
import UserForm from 'sections/user/form/UserForm';
import { ThemeMode } from 'types/config';
import { Invitation } from 'types/invitation';
import { useGetInvitations, useDeleteInvitation, useReSendInvitation, useDownloadInvitations } from 'hooks/invitation/invitation';
import AlertDeleteModal from '@components/AlertDeleteModal';
import AlertResendEmail from '@components/AlertResendEmail';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import { formatDateTime } from 'utils/formatter';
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
  data: Invitation[];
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
  const [invitationModal, setInvitationModal] = useState<boolean>(false);
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [search, setSearch] = useState('');
  const { mutate: downloadInvitations, isPending: isDownloading } = useDownloadInvitations();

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
          <FormModal loading={false} modalToggler={setInvitationModal} open={invitationModal} closeOnBackDropClick={false}>
            <UserForm action={FormActions.ADD} closeModal={(value) => setInvitationModal(value)} />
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
                  downloadInvitations(undefined, {
                    onSuccess: (response) => {
                      const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
                      saveAs(blob, 'invitations.xlsx');
                    },
                    onError: () => {}
                  })
                }
                disabled={isDownloading}
              >
                <DocumentDownload style={{ width: '100%', height: '100%' }} color="#9e9e9e" />
              </IconButton>
            </Tooltip>
            <CustomCan a={Subjects.INVITE} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  setInvitationModal(true);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Invite User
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

const Invitations = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [invitation, setInvitation] = useState<any>(null);
  const [invitationDeleteId, setInvitationDeleteId] = useState<string>('');
  const [invitationResendId, setInvitationResendId] = useState<string>('');
  const [open, setOpen] = useState<boolean>(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('firstName');
  const [invitationModal, setInvitationModal] = useState<boolean>(false);
  const deleteInvitation = useDeleteInvitation();
  const resendInvitation = useReSendInvitation();
  const [resendOpen, setResendOpen] = useState<boolean>(false);
  const [refetchOnPageChange, setRefetchOnPageChange] = useState<boolean>(false);

  const params: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    search: search
  };

  const { isLoading: loadingInvitations, data: data, refetch: invitationRefetch } = useGetInvitations(params);

  useEffect(() => {
    invitationRefetch();
  }, [perPage, search, sortBy]);

  useEffect(() => {
    if (refetchOnPageChange) {
      invitationRefetch();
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

  const handleDelete = async (id: string) => {
    deleteInvitation.mutateAsync(id as string);
    setOpen(!open);
  };

  const handleResendClose = () => {
    setResendOpen(!resendOpen);
  };

  const handleResendEmail = async (id: string) => {
    const data = {
      id: invitation.id,
      firstName: invitation.firstName,
      lastName: invitation.lastName,
      email: invitation.email,
      status: invitation.status,
      role: invitation.role,
      organizationId: invitation.organizationId,
      siteIds: invitation.siteIds
    };
    resendInvitation.mutateAsync({ id: id, payload: data });
    setResendOpen(!resendOpen);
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
          Header: 'Email',
          accessor: 'email'
        },
        {
          Header: 'Sent on',
          accessor: 'emailSentAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            const date = new Date(values.emailSentAt as string);
            return values.emailSentAt ? <Typography variant="subtitle1">{formatDateTime(date, 'date')}</Typography> : '-';
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Invitation | {}> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                {/* <LoadingButton
                  loading={sendInvitation.isPending}
                  loadingPosition="end"
                  variant="outlined"
                  onClick={() => enqueueSnackbar('Invitation Sent', { variant: 'success' })}
                >
                  Resend
                </LoadingButton> */}
                <CustomCan a={Subjects.INVITE} I={Actions.update} isForbidden={false}>
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Resend Email"
                  >
                    <IconButton
                      color="primary"
                      onClick={(e: MouseEvent<HTMLButtonElement>) => {
                        e.stopPropagation();
                        handleResendClose();
                        setInvitation(row.original);
                        setInvitationResendId(row.values.id);
                        // handleResendEmail(row.values.id)
                      }}
                    >
                      <DirectboxSend />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.INVITE} I={Actions.delete} isForbidden={false}>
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
                        setInvitation(row.original);
                        setInvitationDeleteId(row.values.id);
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
    <CustomCan a={Subjects.INVITE} I={Actions.read} isForbidden={true}>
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
                isDataLoading={loadingInvitations}
                loading={loading}
                modalToggler={() => {
                  setInvitationModal(true);
                  setInvitation(null);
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
                isDataLoading={loadingInvitations}
                loading={loading}
                modalToggler={() => {
                  setInvitationModal(true);
                  setInvitation(null);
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
        {invitation && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete(invitationDeleteId)}
            handleClose={handleClose}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this invitation will be permanently deleted.'}
            icon={<Trash />}
            headerText={'Are you sure you want to delete this invitation ?'}
            primaryBtnText={'Delete'}
          />
        )}
        {invitation && (
          <AlertResendEmail
            buttonFunction={() => handleResendEmail(invitationResendId)}
            handleClose={handleResendClose}
            id={1}
            email={invitation.email}
            open={resendOpen}
          />
        )}
        <FormModal loading={false} modalToggler={setInvitationModal} open={invitationModal} closeOnBackDropClick={false}>
          <UserForm action={FormActions.EDIT} closeModal={(value) => setInvitationModal(value)} user={invitation} />
        </FormModal>
      </MainCard>
    </CustomCan>
  );
};

export default Invitations;
