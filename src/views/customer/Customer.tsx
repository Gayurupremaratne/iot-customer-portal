'use client';
import React, { FC, MouseEvent, useEffect, useMemo, useState } from 'react';
import { Stack, TableRow, Typography, Grid, useMediaQuery, styled, useTheme, Button, Tooltip } from '@mui/material';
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
import { CSVExport, TablePagination } from '@components/third-party';
import FormModal from '@components/FormModal';
import ScrollX from '@components/ScrollX';
import { GlobalFilter, renderFilterTypes } from 'utils/react-table';
import { FormActions, UseParams } from 'types/common';
import { AddCircle, Edit, Trash } from 'iconsax-react';
import IconButton from '@components/@extended/IconButton';
import { ThemeMode } from 'types/config';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { Customer } from 'types/customer';
import CustomerForm from 'sections/customer/form/CustomerForm';
import { useDeleteCustomer, useGetCustomers } from 'hooks/customer/customer';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import Avatar from '@components/@extended/Avatar';
import { Actions, Subjects } from 'types/user-permissions';
import CustomCan from '@components/casl/CustomCan';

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
  data: Customer[];
  perPage: number;
  rows: number;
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
  const [customerModal, setCustomerModal] = useState<boolean>(false);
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
    setPageSize,
    setHiddenColumns,
    visibleColumns,
    page,
    state: { expanded },
    preGlobalFilteredRows,
    selectedFlatRows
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
          <FormModal loading={false} modalToggler={setCustomerModal} open={customerModal} closeOnBackDropClick={false}>
            <CustomerForm action={FormActions.ADD} closeModal={(value) => setCustomerModal(value)} />
          </FormModal>
          <GlobalFilter
            sx={{ width: { xl: '250px', md: '190px' } }}
            globalFilter={search}
            placeholder="Search by Name"
            preGlobalFilteredRows={preGlobalFilteredRows}
            setGlobalFilter={(e) => {
              setSearch(e);
              setSearchToProps(e);
            }}
          />
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <CSVExport
              data={selectedFlatRows.length > 0 ? selectedFlatRows.map((d: Row) => d.original) : data}
              filename={'customer-list.csv'}
            />
            <CustomCan a={Subjects.ORGANIZATION} I={Actions.create} isForbidden={false}>
              <Button
                color="secondary"
                onClick={() => {
                  setCustomerModal(true);
                }}
                size="medium"
                startIcon={<AddCircle />}
                variant="contained"
              >
                Add Customer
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

const Customers = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [customer, setCustomer] = useState<any>(null);
  const [customerDeleteId, setCustomerDeleteId] = useState<any>('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [customerModal, setCustomerModal] = useState<boolean>(false);
  const deleteCustomer = useDeleteCustomer();

  const params: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    sortBy: sortBy,
    search: search
  };

  const { isLoading: loadingCustomers, data: data, refetch: customerRefetch } = useGetCustomers(params, true);

  useEffect(() => {
    customerRefetch();
  }, [perPage, search, sortBy]);

  useEffect(() => {
    customerRefetch();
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
    deleteCustomer.mutateAsync(id as string);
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
          Header: 'Customer Name',
          accessor: 'name',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as Customer;

            return values.name ? (
              <Stack width={'200px'} alignItems="center" direction="row" spacing={1.5}>
                <Avatar
                  alt="Avatar 1"
                  size="md"
                  src={values.logoKey ? `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${values.logoKey}` : undefined}
                />
                <Stack spacing={0}>
                  <Typography variant="subtitle1">{values.name}</Typography>
                </Stack>
              </Stack>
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
            return values.status ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.status)}</Typography> : '-';
          }
        },
        {
          Header: 'Group Id',
          accessor: 'groupId'
        },
        {
          Header: 'Created on',
          accessor: 'createdAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            const date = new Date(values.createdAt as string);
            return values.createdAt ? <Typography variant="subtitle1">{formatDateTime(date, 'datetime')}</Typography> : '-';
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Customer | {}> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.ORGANIZATION} I={Actions.update} isForbidden={false}>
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
                        setCustomer(row.original);
                        setCustomerModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.ORGANIZATION} I={Actions.delete} isForbidden={false}>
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
                        setCustomer(row.original);
                        setCustomerDeleteId(row.values.id);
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
    <CustomCan a={Subjects.ORGANIZATION} I={Actions.read} isForbidden={true}>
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
            {data ? (
              <TableComponent
                columns={columns}
                data={data?.data}
                perPage={perPage}
                handleClick={handleClick}
                isDataLoading={loadingCustomers}
                loading={loading}
                modalToggler={() => {
                  setCustomerModal(true);
                  setCustomer(null);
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
                handleClick={handleClick}
                isDataLoading={loadingCustomers}
                loading={loading}
                modalToggler={() => {
                  setCustomerModal(true);
                  setCustomer(null);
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
        {customer && (
          <AlertDeleteModal
            buttonFunction={() => handleDelete(customerDeleteId)}
            handleClose={handleClose}
            icon={<Trash />}
            headerText={`Are you sure you want to delete ${customer.name}?`}
            open={open}
            subText={'You cannot undo this action. All text and information associated with this customer will be permanently deleted.'}
            primaryBtnText={'Delete'}
          />
        )}
        <FormModal loading={false} modalToggler={setCustomerModal} open={customerModal} closeOnBackDropClick={false}>
          {' '}
          <CustomerForm action={FormActions.EDIT} closeModal={(value) => setCustomerModal(value)} customer={customer} />
        </FormModal>
      </MainCard>
    </CustomCan>
  );
};
export default Customers;
