'use client';

import React, { useEffect, useMemo, useState } from 'react';

import { Stack, TableRow, Grid, useMediaQuery, styled, useTheme, Typography, Button } from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import { TablePagination } from '@components/third-party';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import _ from 'lodash';
import CustomCan from '@components/casl/CustomCan';
import { Actions, Subjects } from 'types/user-permissions';
import { capitalizeFirstLetter } from 'utils/formatter';
import { useGetGeneratorTelemetry, useSendGeneratorDownlinks } from 'hooks/generator/generator';
import { useParams } from 'next/navigation';
import { Generator, GeneratorInfo, GetAuxilaryDeviceParams } from 'types/generator';
import { useGetSiteByHostName } from 'hooks/site/site';
import FormModal from '@components/FormModal';
import GeneratorForm from 'sections/generator/form/generator-form';
import { FormActions } from 'types/common';
import { AddCircle, Edit, Delete } from '@mui/icons-material';
import { useDeleteAuxilaryDevice, useGetAuxilaryDeviceByApplicationId } from 'hooks/auxilary-devices/axilary-devices';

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
  data: Generator[];
  rows: number;
  perPage: number;
  loading: boolean;
  isDataLoading: boolean;
  setSortByToProps: (index: string) => void;
  deviceInfo: GeneratorInfo | undefined;
}

function TableComponent({ columns, data, perPage, setSortByToProps, isDataLoading, deviceInfo }: Props) {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const [generatorModal, setGeneratorModal] = useState<boolean>(false);
  const [editModal, setEditModal] = useState<boolean>(false);

  const deleteAuxilaryDevice = useDeleteAuxilaryDevice();

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    setPageSize,
    setHiddenColumns,
    visibleColumns,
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

  const handleDelete = async () => {
    deleteAuxilaryDevice.mutateAsync({
      devEUI: deviceInfo?.deviceEUI as string
    });
  };

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} justifyContent="flex-end" spacing={1} sx={{ p: 3, pb: 0 }}>
          <FormModal loading={false} modalToggler={setGeneratorModal} open={generatorModal} closeOnBackDropClick={false}>
            <GeneratorForm action={FormActions.ADD} closeModal={(value) => setGeneratorModal(value)} />
          </FormModal>
          <FormModal loading={false} modalToggler={setEditModal} open={editModal} closeOnBackDropClick={false}>
            <GeneratorForm action={FormActions.EDIT} closeModal={(value) => setEditModal(value)} deviceId={deviceInfo?.deviceEUI} />
          </FormModal>

          {deviceInfo && deviceInfo?.deviceEUI ? (
            <Stack direction="row" spacing={1}>
              <Button
                color="primary"
                onClick={() => {
                  setEditModal(true);
                }}
                startIcon={<Edit />}
                size="medium"
                variant="contained"
              >
                Edit
              </Button>
              <Button
                color="error"
                onClick={() => {
                  handleDelete();
                }}
                startIcon={<Delete />}
                size="medium"
                variant="contained"
                disabled={deleteAuxilaryDevice.isPending}
              >
                {deleteAuxilaryDevice.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </Stack>
          ) : (
            <Button
              color="secondary"
              onClick={() => {
                setGeneratorModal(true);
              }}
              startIcon={<AddCircle />}
              size="medium"
              variant="contained"
            >
              Add Generator
            </Button>
          )}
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

const Generators = () => {
  const theme = useTheme();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string | null>('name');
  const [refetchOnPageChange, setRefetchOnPageChange] = useState<boolean>(false);
  const params = useParams();
  const hostName = params?.id as string;

  const { data: siteData } = useGetSiteByHostName(hostName);

  const generatorParams: GetAuxilaryDeviceParams = {
    applicationId: siteData?.applicationId ?? '',
    tag: 'GENERATOR'
  };

  const deviceData = useGetAuxilaryDeviceByApplicationId(generatorParams);
  const { data: data, refetch: generatorRefetch, isLoading: loading } = useGetGeneratorTelemetry({ hostname: hostName });

  const { mutateAsync: sendDownlink, isPending: sendingDownlink } = useSendGeneratorDownlinks({
    devEUI: deviceData.data?.deviceEUI ?? '',
    applicationId: siteData?.applicationId ?? ''
  });

  useEffect(() => {
    generatorRefetch();
  }, [perPage, sortBy]);

  useEffect(() => {
    if (refetchOnPageChange) {
      generatorRefetch();
      setRefetchOnPageChange(false);
    }
  }, [currentPage]);

  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'id',
          accessor: 'id',
          disableSortBy: true
        },
        {
          Header: 'Parameter',
          accessor: 'parameter',
          className: 'cell-left',
          disableSortBy: true,
          Cell: ({ row }: { row: Row<Generator | {}> }) => {
            const { values } = row;
            return (
              <Stack width={'500px'} alignItems="left" direction="row" spacing={0}>
                {values.parameter ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.parameter)}</Typography> : '-'}
              </Stack>
            );
          }
        },
        {
          Header: 'Value',
          accessor: 'value',
          className: 'cell-center',
          disableSortBy: true,
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return (
              <Stack width={'500px'} alignItems="left" direction="row" spacing={0}>
                {values.value ? <Typography variant="subtitle1">{values.value}</Typography> : '-'}
              </Stack>
            );
          }
        }
      ] as Column[],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme]
  );

  return (
    <>
      <CustomCan a={Subjects.GENERATOR} I={Actions.read} isForbidden={true}>
        {deviceData && deviceData?.data?.name && (
          <>
            {deviceData.data?.name && (
              <Typography variant="h2" sx={{ mb: 2 }}>
                {deviceData.data?.name}
              </Typography>
            )}
            {deviceData.data?.deviceEUI && (
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                Device EUI: {deviceData.data?.deviceEUI}
              </Typography>
            )}
          </>
        )}

        <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={async () => {
              if (!deviceData.data?.deviceEUI) {
                return;
              }
              await sendDownlink();
              setTimeout(() => generatorRefetch(), 15000);
            }}
            disabled={sendingDownlink || !deviceData.data?.deviceEUI}
          >
            {sendingDownlink ? 'Refreshing...' : 'Refresh'}
          </Button>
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
                  loading={loading}
                  setSortByToProps={(e) => setSortBy(e)}
                  rows={data?.meta?.total}
                  perPage={perPage}
                  isDataLoading={loading || sendingDownlink}
                  deviceInfo={deviceData.data}
                />
              ) : (
                <TableComponent
                  columns={columns}
                  data={[]}
                  loading={loading}
                  rows={0}
                  perPage={perPage}
                  setSortByToProps={() => {}}
                  isDataLoading={loading || sendingDownlink}
                  deviceInfo={deviceData.data}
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
        </MainCard>
      </CustomCan>
    </>
  );
};

export default Generators;
