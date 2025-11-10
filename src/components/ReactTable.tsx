import React, { useState } from 'react';
import { FC, Fragment } from 'react';

import { Table, TableRow, TableBody, TableCell, TableHead, alpha, CircularProgress, useTheme } from '@mui/material';

import { Cell, ColumnInstance, HeaderGroup, Row, TableBodyPropGetter, TableBodyProps, TablePropGetter, TableProps } from 'react-table';

import { EmptyTable, HeaderSort, StyledGridOverlay } from './third-party';

interface Props {
  data: any[];
  isDataLoading: boolean;
  isRefetching?: boolean;
  isStale?: boolean;
  setSortByToProps: (index: string) => void;
  renderRowSubComponent?: FC<any>;
  page: Row<{}>[];
  headerGroups: HeaderGroup<{}>[];
  visibleColumns: ColumnInstance<{}>[];
  expanded: Record<string, boolean>;
  frontendSort?: boolean;
  getTableProps: (propGetter?: TablePropGetter<{}> | undefined) => TableProps;
  getTableBodyProps: (propGetter?: TableBodyPropGetter<{}> | undefined) => TableBodyProps;
  prepareRow: (row: Row<{}>) => void;
  handleOnRowClick?: (index: any) => void;
  gotoPage?: (pageIndex: number) => void;
  pageCount?: number;
  pageIndex?: number;
  pageSize?: number;
  setPageSize?: (pageSize: number) => void;
}

const ReactTable = ({
  headerGroups,
  isDataLoading,
  isRefetching,
  isStale,
  data,
  page,
  visibleColumns,
  renderRowSubComponent,
  expanded,
  frontendSort,
  getTableProps,
  getTableBodyProps,
  prepareRow,
  setSortByToProps,
  handleOnRowClick
}: Props) => {
  const theme = useTheme();
  const [sortBy, setSortBy] = useState<string>();

  const handleSortBy = (columnId: string) => {
    setSortBy(columnId); // Update sorting state
    setSortByToProps(columnId);
  };

  return (
    <>
      <Table {...getTableProps()} stickyHeader sx={{ flex: '1 1 auto' }}>
        <TableHead>
          {headerGroups.map((headerGroup: HeaderGroup<{}>, index: number) => (
            <Fragment key={index}>
              <TableRow {...headerGroup.getHeaderGroupProps()} key={index} sx={{ '& > th:first-of-type': { width: '58px' } }}>
                {headerGroup.headers.map((column: HeaderGroup, i: number) => (
                  <Fragment key={i}>
                    <TableCell sx={{ position: 'sticky !important' }} {...column.getHeaderProps([{ className: column.className }])} key={i}>
                      <HeaderSort column={column} sortBy={sortBy} setSortByToProps={handleSortBy} sort={frontendSort} />
                    </TableCell>
                  </Fragment>
                ))}
              </TableRow>
            </Fragment>
          ))}
        </TableHead>
        <TableBody {...getTableBodyProps()}>
          {isDataLoading || (isRefetching && !isStale) ? (
            <TableRow>
              <TableCell colSpan={10}>
                <StyledGridOverlay alignItems="center" justifyContent="center" spacing={1}>
                  <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
                </StyledGridOverlay>
              </TableCell>
            </TableRow>
          ) : !isDataLoading && data.length === 0 ? (
            <EmptyTable colSpan={10} msg="No Data" />
          ) : (
            page.map((row: Row, i: number) => {
              prepareRow(row);
              const rowProps = row.getRowProps();

              return (
                <Fragment key={i}>
                  <TableRow
                    {...row.getRowProps()}
                    key={i}
                    onClick={() => {
                      if (row.toggleRowSelected && typeof row.toggleRowSelected === 'function') {
                        row.toggleRowSelected();
                      }
                      if (handleOnRowClick) {
                        handleOnRowClick(row.original);
                      }
                    }}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: row.isSelected ? alpha(theme.palette.primary.lighter, 0.35) : 'inherit'
                    }}
                  >
                    {row.cells.map((cell: Cell, index: number) => (
                      <Fragment key={index}>
                        <TableCell
                          {...cell.getCellProps([{ className: cell.column.className }])}
                          key={index}
                          sx={{
                            color:
                              row.cells[4]?.value === 'OFFLINE'
                                ? 'error.main'
                                : (row.original as any)?.siteStatus === 4
                                  ? 'warning.main'
                                  : 'primary'
                          }}
                        >
                          {cell.render('Cell') as React.ReactNode}
                        </TableCell>
                      </Fragment>
                    ))}
                  </TableRow>

                  {row.isExpanded && renderRowSubComponent && renderRowSubComponent({ row, rowProps, visibleColumns, expanded })}
                </Fragment>
              );
            })
          )}
        </TableBody>
      </Table>
    </>
  );
};

export default ReactTable;
