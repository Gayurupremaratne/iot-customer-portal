'use client';
import React, { FC, MouseEvent, useEffect, useState } from 'react';
import { Stack, TableRow, Grid, styled, Button, Tooltip, useTheme, Typography } from '@mui/material';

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
import IconButton from '@components/@extended/IconButton';
import { AddCircle, DocumentCopy, Edit, Trash, UserAdd } from 'iconsax-react';
import ScrollX from '@components/ScrollX';
import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import FormModal from '@components/FormModal';
import HolidayForm from 'sections/holiday/template-form/HolidayForm';
import { TablePagination } from '@components/third-party';
import { FormActions, UseParams } from 'types/common';

import { HolidayTemplate } from 'types/holidayTemplate';
import { useDeleteHolidayTemplate, useGetHolidayTemplates } from 'hooks/holiday-template/holidayTemplate';
import { ThemeMode } from 'types/config';
import { GlobalFilter } from 'utils/react-table';
import DuplicateHolidayForm from 'sections/holiday/duplicate-template-form/DuplicateTemplateForm';
import AssingForm from 'sections/holiday/template-form/AssignForm';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { useCustomerStore } from 'store/customer';
import { Customer } from 'types/customer';
import { useRouter } from 'next/navigation';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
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
  data: HolidayTemplate[];
  perPage: number;
  rows: number;
  loading?: boolean;
  isDataLoading: boolean;
  isSorting?: boolean;
  handleClick: () => void;
  setSortByToProps: (index: string | null) => void;
  setSearchToProps: (index: string) => void;
  setPerPageToProps: (index: number) => void;
  modalToggler: () => void;
  renderRowSubComponent?: FC<any>;
}
function TableComponent({ columns, data, perPage, isDataLoading, isSorting, setSearchToProps, setSortByToProps }: Props) {
  const router = useRouter();

  const [search, setSearch] = useState('');

  const [holidayTemplateAddModal, setHolidayTemplateAddModal] = useState<boolean>(false);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setPageSize,
    page,
    state: { expanded },
    allColumns,
    preGlobalFilteredRows
  } = useTable(
    {
      columns,
      data,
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
    useRowSelect,
    useResizeColumns
  );

  useEffect(() => {
    setPageSize(perPage);
  }, [perPage]);

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <FormModal loading={false} modalToggler={setHolidayTemplateAddModal} open={holidayTemplateAddModal} closeOnBackDropClick={false}>
          <HolidayForm closeModal={setHolidayTemplateAddModal} action={FormActions.ADD} />
        </FormModal>
        <Stack direction="row" justifyContent="space-between" sx={{ p: 3, pb: 0 }}>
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
          <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.create} isForbidden={false}>
            <Button
              color="secondary"
              onClick={() => {
                setHolidayTemplateAddModal(true);
              }}
              size="medium"
              startIcon={<AddCircle />}
              variant="contained"
            >
              Add Holiday Template
            </Button>
          </CustomCan>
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
            isDataLoading={isDataLoading || (isSorting ?? false)}
            isRefetching={isSorting}
            data={data}
            page={page}
            visibleColumns={allColumns}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={setSortByToProps}
            prepareRow={prepareRow}
            frontendSort={true}
            handleOnRowClick={(e) => router.replace(`holiday/${e?.id}/${e.name}`)}
          />
        </ScrollX>
      </Stack>
    </>
  );
}

const Holidays = () => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isSorting, setIsSorting] = useState<boolean>(false);
  const [holidayTemplateEditModal, setHolidayTemplateEditModal] = useState<boolean>(false);
  const [holidayTemplate, setHolidayTemplate] = useState<HolidayTemplate | null>(null);
  const [form, setForm] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [holidayTemplateId, setHolidayTemplateId] = useState<string>('');

  const params: UseParams = {
    pageNumber: currentPage,
    perPage: perPage,
    search: search,
    sortBy: sortBy
  };
  const { isLoading: loadingHolidayTemplates, data: data, refetch: holidayTemplateRefetch } = useGetHolidayTemplates(params, true);
  const holidayTemplateDelete = useDeleteHolidayTemplate();
  const { customers } = useCustomerStore.getState();

  useEffect(() => {
    if (sortBy !== null) {
      setIsSorting(true);
    }
    holidayTemplateRefetch().finally(() => {
      setIsSorting(false);
      setLoading(false);
    });
  }, [sortBy, perPage, currentPage, search]);

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async (id: string) => {
    holidayTemplateDelete.mutateAsync(id as string);
    setOpen(!open);
  };

  const handleClick = () => {
    setLoading(true);
  };

  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'Template Name',
          accessor: 'name',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as HolidayTemplate;
            return values.name ? (
              <Stack width={'200px'}>
                <Typography variant="subtitle1" noWrap>
                  {values.name}
                </Typography>
              </Stack>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Organization',
          accessor: 'organizationId',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as HolidayTemplate;
            const organization = customers.find((customer: Customer) => customer.id === values.organizationId).name;
            return organization ? (
              <Stack width={'200px'}>
                <Typography variant="subtitle1">{capitalizeFirstLetter(organization)}</Typography>
              </Stack>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Date Created',
          accessor: 'createdAt',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as HolidayTemplate;
            return (
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1">{values.createdAt ? formatDateTime(values.createdAt, 'datetime') : '-'}</Typography>
              </Stack>
            );
          }
        },
        {
          Header: 'Updated At',
          accessor: 'updatedAt',
          Cell: ({ row }: { row: Row }) => {
            const values = row.original as HolidayTemplate;
            return (
              <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="subtitle1">{values.updatedAt ? formatDateTime(values.updatedAt, 'datetime') : '-'}</Typography>
              </Stack>
            );
          }
        },
        {
          Header: 'Actions',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<HolidayTemplate> }) => {
            return (
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.create} isForbidden={false}>
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Assign"
                  >
                    <IconButton
                      color="primary"
                      onClick={(e: any) => {
                        e.stopPropagation();
                        setHolidayTemplate(row.original);

                        setAssignModalOpen(true);
                      }}
                    >
                      <UserAdd />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.update} isForbidden={false}>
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
                      color="error"
                      onClick={(e: any) => {
                        e.stopPropagation();
                        setForm('edit-template');
                        setHolidayTemplate(row.original);

                        setHolidayTemplateEditModal(true);
                      }}
                    >
                      <Edit />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.create} isForbidden={false}>
                  <Tooltip
                    componentsProps={{
                      tooltip: {
                        sx: {
                          backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                          opacity: 0.9
                        }
                      }
                    }}
                    title="Duplicate"
                  >
                    <IconButton
                      color="secondary"
                      onClick={(e: any) => {
                        e.stopPropagation();
                        setForm('duplicate-template');
                        setHolidayTemplate(row.original);

                        setHolidayTemplateEditModal(true);
                      }}
                    >
                      <DocumentCopy />
                    </IconButton>
                  </Tooltip>
                </CustomCan>
                <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.delete} isForbidden={false}>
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
                        setHolidayTemplateId(() => row.original.id as string);
                        handleClose();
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
    []
  );

  // const dummyData = {
  //   success: true,
  //   data: [
  //     {
  //       id: '6c61983b-adf9-45f2-9a74-34390e2750b1',
  //       name: 'Test',
  //       createdAt: '2025-03-20T02:10:35.879Z',
  //       updatedAt: '2025-03-20T02:10:35.879Z',
  //       _count: {
  //         DLC3HolidayTemplateSiteAssociation: 0
  //       }
  //     },
  //     {
  //       id: '7baf4aa6-ac1e-4185-ae80-4fdc9d8d7382',
  //       name: 'Test 12121212121212121',
  //       createdAt: '2025-03-21T06:16:51.887Z',
  //       updatedAt: '2025-03-21T06:16:51.887Z',
  //       _count: {
  //         DLC3HolidayTemplateSiteAssociation: 0
  //       }
  //     }
  //   ],
  //   meta: {
  //     total: 27,
  //     lastPage: 3,
  //     currentPage: 1,
  //     perPage: 10,
  //     prev: null,
  //     next: 2
  //   }
  // };
  return (
    <CustomCan a={Subjects.DLC3_HOLIDAY_TEMPLATE} I={Actions.read} isForbidden={true}>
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
                perPage={perPage}
                columns={columns}
                data={data.data}
                handleClick={handleClick}
                isDataLoading={loadingHolidayTemplates}
                isSorting={isSorting}
                modalToggler={() => {}}
                loading={loading}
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
                perPage={perPage}
                columns={columns}
                data={[]}
                handleClick={handleClick}
                isDataLoading={loadingHolidayTemplates}
                isSorting={isSorting}
                modalToggler={() => {}}
                loading={loading}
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
        <FormModal loading={false} modalToggler={setHolidayTemplateEditModal} open={holidayTemplateEditModal} closeOnBackDropClick={false}>
          {form === 'edit-template' ? (
            <HolidayForm
              action={FormActions.EDIT}
              closeModal={(value) => {
                setHolidayTemplateEditModal(value);
                setHolidayTemplate(null);
              }}
              holidayTemplate={holidayTemplate}
            />
          ) : form === 'duplicate-template' && holidayTemplate ? (
            <DuplicateHolidayForm
              holidayTemplateId={holidayTemplate?.id as string}
              closeModal={(value) => setHolidayTemplateEditModal(value)}
            />
          ) : (
            ''
          )}
        </FormModal>
        <FormModal loading={false} modalToggler={setAssignModalOpen} open={assignModalOpen} closeOnBackDropClick={false}>
          <AssingForm action={FormActions.EDIT} closeModal={(value) => setAssignModalOpen(value)} holidayTemplate={holidayTemplate} />
        </FormModal>
        <AlertDeleteModal
          buttonFunction={() => handleDelete(holidayTemplateId)}
          handleClose={handleClose}
          icon={<Trash />}
          headerText={'Are you sure you want to delete?'}
          open={open}
          subText={
            'You cannot undo this action. All text and information associated with this holiday template will be permanently deleted.'
          }
          primaryBtnText={'Delete'}
        />
      </MainCard>
    </CustomCan>
  );
};

export default Holidays;
