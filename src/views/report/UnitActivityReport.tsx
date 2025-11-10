'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

import {
  Stack,
  TableRow,
  Typography,
  Grid,
  useMediaQuery,
  styled,
  useTheme,
  Select,
  SelectChangeEvent,
  MenuItem,
  ListItemText,
  Button,
  ButtonGroup,
  CircularProgress,
  Box,
  Alert,
  Snackbar,
  Tooltip,
  InputLabel
} from '@mui/material';

// THIRD - PARTY
import { Column, useExpanded, useFilters, useGlobalFilter, usePagination, useRowSelect, useSortBy, useTable, Row } from 'react-table';

import ReactTable from '@components/ReactTable';
import { MainCard } from '@components/MainCard';
import { StyledGridOverlay, TablePagination } from '@components/third-party';
import ScrollX from '@components/ScrollX';
import { renderFilterTypes } from 'utils/react-table';
import { DLC_TYPE, DropDownProps } from 'types/common';
import { capitalizeFirstLetter, TimeFormat, TimeFormatWithSeconds } from 'utils/formatter';
import { useParams, useSearchParams } from 'next/navigation';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import { useDownloadUnitActivity, useGetUnitActivityReportData } from 'hooks/report/report';
import { UnitActivity } from 'types/unit-activity';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import moment from 'moment-timezone';
import ReactEcharts from 'echarts-for-react';
import { useGetSiteByHostName } from 'hooks/site/site';
import { Site } from 'types/site';
import { DocumentDownload } from 'iconsax-react';
import { useGetUnitsForReports } from 'hooks/dlc/dlc';
import { useGetConcatSensorsHistory } from 'hooks/lorawan/lorawan';
import { useTableFilters } from 'hooks/useTableFilters';
import { useGetIncidentForUnitActivity } from 'hooks/incident/incident';
import { NoDataCard } from '@components/NoData';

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
  siteData?: Site;
  columns: Column[];
  data: UnitActivity[];
  rows: number;
  isDataLoading: boolean;
  unitList: any[] | undefined;
  loadingUnits: boolean;
}

interface ChartWrapperProps {
  data: UnitActivity[];
  timeZone: string;
}

export function formatDateToISOStringWithoutTimezone(dateString: any) {
  const formattedDate = new Date(dateString).toISOString().slice(0, 19).replace('T', ' ');
  return formattedDate;
}

function TableComponent({
  siteData,
  columns,
  data,
  isDataLoading,
  unitList,
  loadingUnits,
  filterLoading,
  setFilterLoading
}: Props & { filterLoading: boolean; setFilterLoading: React.Dispatch<React.SetStateAction<boolean>> }) {
  const theme = useTheme();
  const timeZone = siteData?.serverTimezone || 'America/New_York';
  const now = useMemo(() => moment().tz(timeZone), [timeZone]);
  const lastWeek = useMemo(() => now.clone().subtract(7, 'days').startOf('day'), [now]);
  const downloadReport = useDownloadUnitActivity();
  const { filters, updateFilters } = useTableFilters('unit-activity-report');
  const matchDownXS = useMediaQuery(theme.breakpoints.down('xs'));
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));
  const filterTypes = useMemo(() => renderFilterTypes, []);
  const initialStartDate = useMemo(() => new Date(lastWeek.format('MM/DD/YYYY HH:mm:ss')), [lastWeek]);
  const initialEndDate = useMemo(() => new Date(now.format('MM/DD/YYYY HH:mm:ss')), [now]);
  const [startDate, setStartDate] = useState<Date | null>(filters.startDate ?? initialStartDate);
  const [endDate, setEndDate] = useState<Date | null>(filters.endDate ?? initialEndDate);
  // const [isPeriodFilterDisabled, setIsPeriodFilterDisabled] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<string | null>(filters.filterPeriod ?? '1W');
  const [validationMessage, setValidationMessage] = useState<string>('');

  // const sortOptions: DropDownProps[] = [
  //   { value: 'hour', label: 'hour' },
  //   { value: 'minute', label: 'minute' }
  // ];
  const param = useParams();
  const { id } = param;

  const buttons = [
    { label: '1H', value: '1H' },
    { label: '6H', value: '6H' },
    { label: '12H', value: '12H' },
    { label: '1D', value: '1D' },
    { label: '1W', value: '1W' },
    { label: '2W', value: '2W' },
    { label: '1M', value: '1M' }
    // { label: '3M', value: '3M' }
  ];

  const handleButtonClick = (value: string) => {
    setFilterLoading(true);
    setValidationMessage('');
    let newStartDate: moment.Moment | null = null;
    updateFilters({ filterPeriod: value });
    setSelectedPeriod(value);
    switch (value) {
      case '1H':
        newStartDate = now.clone().subtract(1, 'hours');
        // setIsPeriodFilterDisabled(false);
        break;
      case '6H':
        newStartDate = now.clone().subtract(6, 'hours');
        // setIsPeriodFilterDisabled(false);
        break;
      case '12H':
        newStartDate = now.clone().subtract(12, 'hours');
        // setIsPeriodFilterDisabled(false);
        break;
      case '1D':
        newStartDate = now.clone().subtract(1, 'days');
        // updateFilters({ sortPeriod: 'hour' });
        // setIsPeriodFilterDisabled(true);
        break;
      case '1W':
        newStartDate = now.clone().subtract(1, 'weeks');
        // updateFilters({ sortPeriod: 'hour' });
        // setIsPeriodFilterDisabled(true);
        break;
      case '2W':
        newStartDate = now.clone().subtract(2, 'weeks');
        // updateFilters({ sortPeriod: 'hour' });
        // setIsPeriodFilterDisabled(true);
        break;
      case '1M':
        newStartDate = now.clone().subtract(1, 'months');
        // updateFilters({ sortPeriod: 'hour' });
        // setIsPeriodFilterDisabled(true);
        break;
      // case '3M':
      //   newStartDate = now.clone().subtract(3, 'months');
      //   updateFilters({ sortPeriod: 'hour' });
      //   setIsPeriodFilterDisabled(true);
      //   break;
      default:
        newStartDate = null;
        // setIsPeriodFilterDisabled(true);
        break;
    }

    const formattedStartDate = newStartDate ? new Date(moment(newStartDate).format('MM/DD/YYYY HH:mm:ss')) : null;
    const formattedNow = new Date(now.format('MM/DD/YYYY HH:mm:ss'));

    updateFilters({ startDate: formattedStartDate });
    setStartDate(formattedStartDate);

    updateFilters({ endDate: formattedNow });
    setEndDate(formattedNow);
  };

  const handleStartDateChange = (newValue: Date | null) => {
    if (newValue && endDate) {
      const daysDiff = moment(endDate).diff(moment(newValue), 'days');
      if (daysDiff > 31) {
        setValidationMessage('Date range cannot exceed 1 month. Only 1 month range is allowed.');
        return;
      }
    }
    setValidationMessage('');
    updateFilters({ startDate: newValue, filterPeriod: null });
    setSelectedPeriod(null);
    setStartDate(newValue);
  };

  const handleEndDateChange = (newValue: Date | null) => {
    if (startDate && newValue) {
      const daysDiff = moment(newValue).diff(moment(startDate), 'days');
      if (daysDiff > 31) {
        setValidationMessage('Date range cannot exceed 1 month. Only 1 month range is allowed.');
        return;
      }
    }
    setValidationMessage('');
    updateFilters({ endDate: newValue, filterPeriod: null });
    setSelectedPeriod(null);
    setEndDate(newValue);
  };

  const handleDownload = async () => {
    try {
      const hostName = Array.isArray(id) ? id[0] : id;
      const selectedUnitObj = unitList?.find((u: any) => String(u.unit) === (filters.unit || String(unitList?.[0]?.value)));
      const payload = {
        startDate: moment(filters.startDate ?? lastWeek.toDate()).format('MM-DD-YYYY HH:mm:ss'),
        endDate: moment(filters.endDate ?? now.toDate()).format('MM-DD-YYYY HH:mm:ss'),
        tstatEUI: selectedUnitObj?.tstatEUI,
        hostName: siteData?.hostName,
        dlcType: siteData?.dlcType,
        unitId: filters.unit || String(unitList?.[0]?.value)
        // period: filters.sortPeriod
      };
      await downloadReport.mutateAsync({ payload, hostName: siteData?.hostName || hostName });
    } catch (error) {
      console.error('Failed to download report:', error);
    }
  };

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    visibleColumns,
    page,
    gotoPage,
    setPageSize,
    state: { expanded, pageIndex, pageSize }
  } = useTable(
    {
      columns,
      data,
      filterTypes,
      initialState: { pageIndex: 0, pageSize: 10 }
    },
    useGlobalFilter,
    useFilters,
    useSortBy,
    useExpanded,
    usePagination,
    useRowSelect
  );

  useEffect(() => {
    if (!isDataLoading && !loadingUnits) {
      setFilterLoading(false);
    }
  }, [isDataLoading, loadingUnits]);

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
          <Stack alignItems="center" direction={matchDownSM ? 'column' : 'row'} spacing={2}>
            <InputLabel id="type">Unit Number</InputLabel>
            <Select
              id="type"
              sx={{ width: '250px', height: '47px' }}
              value={filters.unit || String(unitList?.[0]?.value)}
              onChange={(event: SelectChangeEvent<string>) => {
                const selectedUnitValue = event.target.value;
                const selectedUnit = unitList?.find((item) => String(item.value) === selectedUnitValue);
                if (selectedUnit) {
                  updateFilters({ unit: String(selectedUnit.value) });
                }
              }}
              disabled={isDataLoading}
              renderValue={(selected) => {
                const selectedType = unitList?.find((item) => item.value === Number(selected));

                return selectedType ? (
                  <Typography>{capitalizeFirstLetter(selectedType.label)}</Typography>
                ) : (
                  <Typography>No Units Available</Typography>
                );
              }}
            >
              {loadingUnits ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50px' }}>
                  <CircularProgress size={20} />
                </Box>
              ) : unitList && unitList?.length > 0 ? (
                unitList?.map((column: DropDownProps) => (
                  <MenuItem key={String(column.value)} value={String(column.value)}>
                    {' '}
                    <ListItemText primary={capitalizeFirstLetter(column.label)} />
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No Units Available</MenuItem>
              )}
            </Select>

            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                value={new Date(startDate?.toString() as string)}
                onChange={handleStartDateChange}
                slotProps={{ textField: { placeholder: 'From' } }}
              />
            </LocalizationProvider>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DateTimePicker
                value={new Date(endDate?.toString() as string)}
                minDateTime={startDate ?? new Date()}
                onChange={handleEndDateChange}
                slotProps={{ textField: { placeholder: 'To' } }}
              />
            </LocalizationProvider>
            {/* Granularity picker commented out
            <Select
              id="type"
              displayEmpty
              value={filters.sortPeriod || 'hour'}
              sx={{ width: '190px', height: '47px' }}
              onChange={(event: SelectChangeEvent<string>) => {
                updateFilters({ sortPeriod: event.target.value });
              }}
              renderValue={(selected) => {
                const option = sortOptions.find((opt) => opt.value === selected);
                if (!selected || !option) {
                  return <Typography color="#9E9E9E">{capitalizeFirstLetter(selected)}</Typography>;
                }
                return capitalizeFirstLetter(option.label);
              }}
              disabled={isPeriodFilterDisabled}
            >
              {sortOptions.map((column: DropDownProps) => (
                <MenuItem key={column.value} value={column.value}>
                  <ListItemText primary={capitalizeFirstLetter(column.label)} />
                </MenuItem>
              ))}
            </Select>
            */}
          </Stack>
          <Stack alignItems="center" direction={matchDownXS || matchDownSM || matchDownMD ? 'column' : 'row'} spacing={1.5}>
            <Tooltip title="Download report">
              <DocumentDownload size={28} style={{ color: 'gray', marginTop: 4 }} onClick={handleDownload} />
            </Tooltip>
          </Stack>
        </Stack>
        {validationMessage && (
          <Stack direction="column" alignItems="center" sx={{ px: 3, pb: 0 }}>
            <Typography color="error" variant="body2" sx={{ textAlign: 'center' }}>
              {validationMessage}
            </Typography>
          </Stack>
        )}
        <Stack direction="column" alignItems="center" spacing={2} sx={{ p: 2, pb: 0 }}>
          <Stack direction="column" spacing={1}>
            <ButtonGroup variant="text" aria-label="text button group">
              {buttons.map((button) => (
                <Button
                  disabled={isDataLoading || loadingUnits}
                  key={button.value}
                  onClick={() => handleButtonClick(button.value)}
                  style={{
                    color: selectedPeriod === button.value ? theme.palette.primary[900] : '#2AA1AF',
                    margin: '0 4px'
                  }}
                >
                  {button.label}
                </Button>
              ))}
            </ButtonGroup>
          </Stack>

          <Stack direction="column" spacing={1}>
            <ButtonGroup variant="outlined" size="small">
              {!filters.loadingIncidents ? (
                filters?.allIncidents?.map((incident: any) => {
                  const isSelected = Array.isArray(filters.incidentIds) && filters.incidentIds[0] === incident.id;
                  return (
                    <Tooltip key={incident.id} title={incident.title} arrow>
                      <Button
                        onClick={() => {
                          if (isSelected) {
                            updateFilters({ incidentIds: [] }); // Deselect if already selected
                          } else {
                            updateFilters({ incidentIds: [incident.id] }); // Only one selected at a time
                          }
                        }}
                        style={{
                          color: isSelected ? theme.palette.primary[900] : undefined,

                          borderColor: isSelected ? theme.palette.primary[900] : undefined
                        }}
                      >
                        {incident.incidentId}
                      </Button>
                    </Tooltip>
                  );
                })
              ) : (
                <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
              )}
            </ButtonGroup>
          </Stack>
        </Stack>

        <Stack
          sx={{
            position: 'relative',
            flexGrow: 1,
            minHeight: 200,
            p: 0,
            pb: 5
          }}
        >
          {(filterLoading || isDataLoading || loadingUnits) && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(2px)'
              }}
            >
              <CircularProgress size={60} color="primary" />
            </Box>
          )}
          <Grid
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              filter: filterLoading || isDataLoading || loadingUnits ? 'blur(2px)' : 'none'
            }}
          >
            {data.length > 0 ? (
              <ChartWrapper data={data ?? []} timeZone={timeZone} />
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50px', paddingTop: 10 }}>
                <NoDataCard msg="No Data" />
              </Box>
            )}
          </Grid>
        </Stack>

        <ScrollX
          sx={{
            height: {
              xs: 'calc(100vh - 210px)',
              sm: 'calc(100vh - 400px)',
              md: 'calc(100vh - 300px)',
              lg: 'calc(100vh - 200px)',
              xl: 'calc(100vh - 380px)'
            },
            position: 'relative',
            filter: isDataLoading || loadingUnits ? 'blur(2px)' : 'none'
          }}
        >
          <ReactTable
            headerGroups={headerGroups}
            isDataLoading={isDataLoading || loadingUnits}
            data={data ?? []}
            page={page}
            visibleColumns={visibleColumns}
            expanded={expanded}
            getTableProps={getTableProps}
            getTableBodyProps={getTableBodyProps}
            setSortByToProps={() => {}}
            prepareRow={prepareRow}
            frontendSort={true}
          />
        </ScrollX>
        <Stack sx={{ mt: 'auto' }}>
          <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' } }}>
            <Grid sx={{ p: 4, py: 3 }}>
              <TablePagination
                gotoPage={gotoPage}
                rows={data.length}
                setPageSize={setPageSize}
                pageIndex={pageIndex}
                pageSize={pageSize}
                totalItems={data?.length as number}
              />
            </Grid>
          </TableRow>
        </Stack>
      </Stack>
    </>
  );
}

function ChartWrapper({ data, timeZone }: ChartWrapperProps) {
  const powerValues = data.map((item) => {
    const val = item.power ?? item.kwHours;
    if (val === undefined || val === null || isNaN(Number(val))) {
      return '-';
    }
    return +Number(val).toFixed(1);
  });

  const currentTempValues = data.map((item) => +(item.avgTemp ?? item.currentTemperature)?.toFixed(1) || 0);

  const setTempValues = data.map((item) => +(item.setTemp ?? item.setTemperature)?.toFixed(1) || 0);

  const supplyTempValues = data.map((item) => +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0);

  const outsideTempValues = data.map((item) => +item.outsideTemp?.toFixed(1) || 0);

  const humidityValues = data.map((item) => {
    const humidity = item?.humidity;

    return humidity !== undefined && humidity !== null ? +humidity.toFixed(1) : 0;
  });

  const outsideHumidityValues = data.map((item) => {
    const outsideHumid = item?.outsideHumid;

    return outsideHumid !== undefined && outsideHumid !== null ? +outsideHumid.toFixed(1) : 0;
  });

  const statuses = data.map((item) => (!item.status ? '-' : item.status));

  const modes = data.map((item) => (!item.mode ? '-' : item.mode));

  const overide = data.map((item) => (typeof item.isOverride == 'boolean' ? (item.isOverride ? 'On' : 'Off') : '-'));

  const demandManagementValues = data.map((item) => (item.demand_managed === true ? 'On' : item.demand_managed === false ? 'Off' : '-'));

  const allValues = [...currentTempValues, ...setTempValues, ...supplyTempValues, ...outsideTempValues];

  const getMin = (arr: number[]) => arr.reduce((min, val) => Math.min(min, val), Infinity);

  const getMax = (arr: number[]) => arr.reduce((max, val) => Math.max(max, val), -Infinity) + 10;

  const lowestTempValue = getMin(allValues);

  const highestTempValue = getMax(allValues);

  const allHumidityValues = [...humidityValues, ...outsideHumidityValues];

  const lowestHumidValue = getMin(allHumidityValues) - 2;

  const highestHumidValue = getMax(allHumidityValues.filter((v): v is number => typeof v === 'number')) - 10 + 2;

  const highestPowerValue = getMax(powerValues.filter((v): v is number => typeof v === 'number'));

  const colors = {
    lightBlue: '#3cdfff',

    pink: '#ce3df3',

    dataZoom: '#8392A5',

    red: '#CD5C5C',

    orange: '#F39C12',

    green: '#91CC75',

    legendColor: '#A1AEB1',

    blue: '#3357FF',

    lightRed: '#FBC4AB',

    ticket: 'rgba(37, 150, 190)',

    coolCutOff: '#00CED1', // Dark turquoise for cool cut off

    heatCutOff: '#FF6347', // Tomato red for heat cut off

    coolCutIn: '#87CEEB', // Sky blue for cool cut in

    heatCutIn: '#FF8C00', // Dark orange for heat cut in

    outsideHumid: '#ADD8E6'
  };

  const { filters } = useTableFilters('unit-activity-report');

  const visibleIncidents =
    filters?.allIncidents?.length > 0 && filters?.incidentIds?.length > 0
      ? filters.allIncidents
          .filter((incident: any) => filters.incidentIds.includes(incident.id))
          .map((incident: any) => ({
            ...incident,
            startDateFormatted: moment(incident.startDate).tz(timeZone).format(TimeFormatWithSeconds),
            endDateFormatted: incident.endDate ? moment(incident.endDate).tz(timeZone).format(TimeFormatWithSeconds) : '-'
          }))
      : [];

  const chartDates = data
    .map((item) => {
      if (!item.createdAt) {
        return null;
      }
      const m = moment(item.createdAt);
      return m.isValid() ? m.tz(timeZone).format(TimeFormatWithSeconds) : null;
    })
    .filter(Boolean);

  const incidentTimestamps = visibleIncidents.flatMap((incident: any) => [
    moment(incident.startDate).tz(timeZone).format(TimeFormatWithSeconds),
    moment(incident.endDate ?? new Date())
      .tz(timeZone)
      .format(TimeFormatWithSeconds)
  ]);

  const dates = Array.from(new Set([...chartDates, ...incidentTimestamps])).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  const markAreaData = visibleIncidents.map((incident: any) => [
    {
      name: incident.incidentId,
      xAxis: moment(incident.startDate).tz(timeZone).format(TimeFormatWithSeconds),
      itemStyle: {
        color: colors.ticket,
        borderColor: colors.ticket,
        borderWidth: 1,
        opacity: 0.2
      },
      label: {
        show: false
      }
    },
    {
      xAxis: moment(incident.endDate ?? new Date())
        .tz(timeZone)
        .format(TimeFormatWithSeconds)
    }
  ]);

  // For supplyTemp, create separate data arrays for different cut event types
  const supplyTempCoolCutOffData = data.map((item) => {
    const value = +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0;
    return item.cut_event_type === 'cut_off_cool' ? value : null;
  });

  const supplyTempHeatCutOffData = data.map((item) => {
    const value = +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0;
    return item.cut_event_type === 'cut_off_heat' ? value : null;
  });

  const supplyTempCoolCutInData = data.map((item) => {
    const value = +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0;
    return item.cut_event_type === 'cut_in_cool' ? value : null;
  });

  const supplyTempHeatCutInData = data.map((item) => {
    const value = +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0;
    return item.cut_event_type === 'cut_in_heat' ? value : null;
  });

  const supplyTempDefaultData = data.map((item) => {
    const value = +(item.supplyTemp ?? item.supplyTemperature)?.toFixed(1) || 0;
    return value;
  });

  const cutOffTypeData = data.map((item) =>
    item.cut_event_type === 'cut_off_cool'
      ? 'Cool Cut Off'
      : item.cut_event_type === 'cut_off_heat'
        ? 'Heat Cut Off'
        : item.cut_event_type === 'cut_in_cool'
          ? 'Cool Cut In'
          : item.cut_event_type === 'cut_in_heat'
            ? 'Heat Cut In'
            : '-'
  );

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      formatter: function (params: any) {
        const date = params[0].axisValue;

        const incident = visibleIncidents.find((inc: any) => {
          return date >= inc.startDateFormatted && date <= inc.endDateFormatted;
        });

        const tooltipLines = params.map((item: any) => {
          const displayValue = item.data === null || item.data === undefined ? '-' : item.data;
          return `<div>
        <span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${item.color};"></span>
        ${item.seriesName}: <b>${displayValue}</b>
      </div>`;
        });

        if (incident) {
          tooltipLines.push(`
        <hr style="margin: 6px 0;" />
        <div><strong>🛑 Incident ${incident.incidentId}</strong></div>
        <div><b>Title:</b> ${incident.title || '-'}</div>
        <div><b>Status:</b> ${incident.status}</div>
        <div><b>Start:</b> ${moment(incident.startDate).tz(timeZone).format(TimeFormatWithSeconds)}</div>
        <div><b>End:</b> ${incident.endDate ? moment(incident.endDate).tz(timeZone).format(TimeFormatWithSeconds) : '-'}</div>
        
      `);
        }

        return `<div><b>${date}</b></div>${tooltipLines.join('')}`;
      }
    },

    legend: {
      data: ['Unit Power', 'Set Temp', 'Current Temp', 'Outside Temp', 'Supply Temp', 'Humidity', 'Outside Humidity', 'Demand Management'],

      top: 10,

      orient: 'horizontal',

      textStyle: {
        color: colors.legendColor
      }
    },

    grid: {
      left: '15%',

      right: '16%'
    },

    xAxis: {
      type: 'category',

      data: dates
    },

    yAxis: [
      {
        type: 'value',

        name: 'Power',

        position: 'right',

        alignTicks: true,

        axisLine: {
          show: true,

          lineStyle: {
            color: colors.red
          }
        },

        axisLabel: {
          formatter: (value: number) => `${value.toFixed(1)} Kwh`
        },

        max: highestPowerValue + 5
      },

      {
        type: 'value',

        name: 'Temp (°F)',

        position: 'left',

        alignTicks: true,

        axisLine: {
          show: true,

          lineStyle: {
            color: colors.green
          }
        },

        axisLabel: {
          formatter: (value: number | string) => Number(value).toFixed(1)
        },

        axisPointer: {
          label: {
            formatter: (params: any) => `${Number(params.value).toFixed(1)}`
          }
        },

        max: highestTempValue + 10,

        min: lowestTempValue - 10
      },

      {
        type: 'value',

        name: 'Hum ( % )',

        position: 'left',

        alignTicks: true,

        offset: 80,

        axisLine: {
          show: true,

          lineStyle: {
            color: colors.lightBlue
          }
        },

        axisLabel: {
          formatter: (value: number | string) => `${Number(value).toFixed(1)}`
        },

        axisPointer: {
          label: {
            formatter: (params: any) => `${Number(params.value).toFixed(1)}`
          }
        },
        max: highestHumidValue + 5,

        min: lowestHumidValue - 5
      }
    ],

    dataZoom: [
      {
        textStyle: {
          color: colors.dataZoom
        },

        brushSelect: true
      },

      {
        type: 'inside'
      }
    ],

    series: [
      {
        name: 'Unit Power',

        data: powerValues,

        yAxisIndex: 0,

        type: 'bar',

        sampling: 'lttb',

        itemStyle: {
          color: 'rgba(255, 127, 127, 0.2)',

          barBorderWidth: 2,

          barBorderColor: colors.red
        }
      },

      {
        name: 'Set Temp',

        data: setTempValues,

        yAxisIndex: 1,

        type: 'line',

        sampling: 'lttb',

        itemStyle: {
          color: colors.green
        },

        lineStyle: {
          width: 2
        }
      },

      {
        name: 'Current Temp',

        data: currentTempValues,

        yAxisIndex: 1,

        type: 'line',

        sampling: 'lttb',

        itemStyle: {
          color: colors.blue
        },

        lineStyle: {
          width: 2
        }
      },

      {
        name: 'Outside Temp',

        data: outsideTempValues,

        yAxisIndex: 1,

        type: 'line',

        sampling: 'lttb',

        itemStyle: {
          color: colors.orange
        },

        lineStyle: {
          width: 2
        }
      },

      {
        name: 'Cut In / Off Type',
        data: cutOffTypeData,
        yAxisIndex: 1,
        type: 'line',
        z: 3,
        legendHoverLink: false
      },

      {
        name: 'Supply Temp (Cool Cut Off)',
        data: supplyTempCoolCutOffData,
        yAxisIndex: 1,
        type: 'line',
        showSymbol: false,
        symbolSize: 12,
        itemStyle: { color: colors.coolCutOff },
        lineStyle: { color: colors.coolCutOff, width: 2 },
        z: 3,
        tooltip: {
          show: false
        },
        legendHoverLink: false
      },

      {
        name: 'Supply Temp (Heat Cut Off)',
        data: supplyTempHeatCutOffData,
        yAxisIndex: 1,
        type: 'line',
        showSymbol: false,
        symbolSize: 12,
        itemStyle: { color: colors.heatCutOff },
        lineStyle: { color: colors.heatCutOff, width: 2 },
        z: 3,
        tooltip: {
          show: false
        },
        legendHoverLink: false
      },

      {
        name: 'Supply Temp (Cool Cut In)',
        data: supplyTempCoolCutInData,
        yAxisIndex: 1,
        type: 'line',
        showSymbol: false,
        symbolSize: 12,
        itemStyle: { color: colors.coolCutIn },
        lineStyle: { color: colors.coolCutIn, width: 2 },
        z: 3,
        tooltip: {
          show: false
        },
        legendHoverLink: false
      },

      {
        name: 'Supply Temp (Heat Cut In)',
        data: supplyTempHeatCutInData,
        yAxisIndex: 1,
        type: 'line',
        showSymbol: false,
        symbolSize: 12,
        itemStyle: { color: colors.heatCutIn },
        lineStyle: { color: colors.heatCutIn, width: 2 },
        z: 3,
        tooltip: {
          show: false
        },
        legendHoverLink: false
      },

      {
        name: 'Supply Temp',
        data: supplyTempDefaultData,
        yAxisIndex: 1,
        type: 'line',
        showSymbol: false,
        itemStyle: { color: colors.pink },
        lineStyle: { color: colors.pink, width: 2 },
        z: 2
      },

      {
        name: 'Humidity',

        data: humidityValues,

        yAxisIndex: 2,

        type: 'line',

        sampling: 'lttb',

        itemStyle: {
          color: colors.lightBlue
        },

        lineStyle: {
          width: 2
        }
      },

      {
        name: 'Outside Humidity',

        data: outsideHumidityValues,

        yAxisIndex: 2,

        type: 'line',

        sampling: 'lttb',

        itemStyle: {
          color: colors.outsideHumid
        },

        lineStyle: {
          width: 2
        }
      },

      {
        name: 'Demand Management',
        data: demandManagementValues,
        yAxisIndex: 1,
        type: 'line',
        sampling: 'lttb',
        itemStyle: {
          color: '#FFD600'
        },
        lineStyle: {
          width: 2,
          type: 'dashed'
        }
      },

      {
        name: 'Status',
        data: statuses,
        type: 'line',
        yAxisIndex: 2,
        showSymbol: false,
        lineStyle: { opacity: 0 },
        itemStyle: { opacity: 0 },
        tooltip: {
          formatter: (params: any) => `Status: ${params.value}`
        }
      },

      {
        name: 'Mode',
        data: modes,
        type: 'line',
        yAxisIndex: 2,
        showSymbol: false,
        lineStyle: { opacity: 0 },
        itemStyle: { opacity: 0 },
        tooltip: {
          formatter: (params: any) => `Status: ${params.value}`
        }
      },

      {
        name: 'Override',
        data: overide,
        type: 'line',
        yAxisIndex: 2,
        showSymbol: false,
        lineStyle: { opacity: 0 },
        itemStyle: { opacity: 0 },
        tooltip: {
          formatter: (params: any) => `Overide: ${params.value}`
        }
      },

      {
        name: 'Incidents',
        type: 'line',
        data: [],
        yAxisIndex: 1,
        showSymbol: false,
        lineStyle: { opacity: 0 },
        itemStyle: { opacity: 0 },
        tooltip: {
          show: false
        },
        markArea: {
          data: markAreaData
        }
      }
    ]
  };

  const chartRef = useRef<any>(null);

  const [customTooltip, setCustomTooltip] = useState<{ x: number; y: number; incident: any } | null>(null);

  const onEvents = {
    click: (params: any) => {
      if (params.componentType === 'markArea') {
        // Find the incident by name or xAxis value
        const incident = visibleIncidents.find((inc: any) => inc.incidentId === params.name);
        if (incident && params.event) {
          setCustomTooltip({
            x: params.event.event.offsetX,
            y: params.event.event.offsetY,
            incident
          });
        }
      } else {
        setCustomTooltip(null); // Hide on other clicks
      }
    },
    dblclick: () => setCustomTooltip(null),
    legendselectchanged: (params: any) => {
      const chart = chartRef.current?.getEchartsInstance();
      if (chart) {
        if (params.name === 'Supply Temp' && !params.selected['Supply Temp']) {
          // Hide all supply temp series
          chart.dispatchAction({
            type: 'legendUnSelect',
            name: 'Supply Temp (Cool)'
          });
          chart.dispatchAction({
            type: 'legendUnSelect',
            name: 'Supply Temp (Heat)'
          });
        } else if (params.name === 'Supply Temp' && params.selected['Supply Temp']) {
          // Show all supply temp series
          chart.dispatchAction({
            type: 'legendSelect',
            name: 'Supply Temp (Cool)'
          });
          chart.dispatchAction({
            type: 'legendSelect',
            name: 'Supply Temp (Heat)'
          });
        }
      }
    }
  };

  return (
    <div style={{ position: 'relative', width: '90vw', height: '500px' }}>
      <ReactEcharts ref={chartRef} option={option} style={{ width: '90vw', height: '500px' }} onEvents={onEvents} />

      {customTooltip && (
        <div
          style={{
            position: 'absolute',
            left: customTooltip.x,
            top: customTooltip.y,
            background: '#222',
            color: '#fff',
            padding: 12,
            borderRadius: 8,
            zIndex: 1000,
            minWidth: 200
          }}
        >
          <div>
            <strong>🛑 Incident {customTooltip.incident.incidentId}</strong>
          </div>
          <div>
            <b>Title:</b> {customTooltip.incident.title || '-'}
          </div>
          <div>
            <b>Description:</b> {customTooltip.incident.description || '-'}
          </div>
          <div>
            <b>Start:</b> {customTooltip.incident.startDateFormatted}
          </div>
          <div>
            <b>End:</b> {customTooltip.incident.endDateFormatted || '-'}
          </div>
          <div>
            <b>Status:</b> {customTooltip.incident.status}
          </div>
          <a
            href={`/${customTooltip.incident.hostName}/incident/${customTooltip.incident.id}`}
            style={{ color: '#4FC3F7', textDecoration: 'underline', marginTop: 8, display: 'inline-block' }}
            target="_blank"
            rel="noopener noreferrer"
          >
            View incident
          </a>
          <div>
            <button
              onClick={() => setCustomTooltip(null)}
              style={{
                marginTop: 8,
                color: '#fff',
                background: 'none',
                border: '1px solid #fff',
                borderRadius: 4,
                padding: '2px 8px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const UnitActivityReportView = () => {
  const theme = useTheme();
  const param = useParams();
  const { id } = param;
  const searchParams = useSearchParams();
  const { data: siteData } = useGetSiteByHostName(id as string, false);
  const timeZone = siteData?.serverTimezone || 'America/New_York';
  const now = useMemo(() => moment().tz(timeZone), [timeZone]);
  const lastWeek = useMemo(() => now.clone().subtract(7, 'days').startOf('day'), [now]);
  const [openSnackbar, setOpenSnackbar] = useState(true);
  const [data, setData] = useState<any>();
  const [filterLoading, setFilterLoading] = useState(false);
  const { filters, updateFilters } = useTableFilters('unit-activity-report');
  const hasProcessedRef = useRef(false);

  // Check for URL parameters and update filters
  useEffect(() => {
    const unitParam = searchParams.get('unit');
    if (unitParam && !hasProcessedRef.current) {
      updateFilters({ unit: unitParam });
      hasProcessedRef.current = true;
    }
  }, [searchParams]);

  useEffect(() => {
    if (filters.hostName && filters.hostName !== id && !filters.fromOverview) {
      updateFilters({ unit: '', filterPeriod: '1W', hostName: id, startDate: lastWeek.toDate(), endDate: now.toDate() });
    } else if (filters.hostName && filters.hostName == id && !filters.fromOverview) {
      updateFilters({ unit: getUnits()?.[0]?.value, filterPeriod: '1W', startDate: lastWeek.toDate(), endDate: now.toDate() });
    } else if (filters.hostName && filters.hostName == id) {
      updateFilters({
        hostName: id,
        unit: getUnits()?.[0]?.value,
        filterPeriod: '1W',
        startDate: lastWeek.toDate(),
        endDate: now.toDate()
      });
    }
  }, []);

  const { data: unitListRaw, isFetching: loadingUnits } = useGetUnitsForReports(id as string);
  const incidentQueryParams = {
    startDate: filters?.startDate ? new Date(filters?.startDate).toISOString() : new Date(lastWeek.toDate()).toISOString(),
    endDate: filters?.endDate ? new Date(filters?.endDate).toISOString() : new Date(now.toDate()).toISOString(),
    unitNumber: filters.unit,
    hostName: id as string
  };

  const { data: incData, isLoading: loadingIncidents } = useGetIncidentForUnitActivity(incidentQueryParams);

  const params = {
    unitId: filters.unit,
    startDate: moment(filters.startDate ?? lastWeek.toDate()).format('MM-DD-YYYY HH:mm:ss'),
    endDate: moment(filters.endDate ?? now.toDate()).format('MM-DD-YYYY HH:mm:ss')
    // period: filters.sortPeriod || 'hour'
  };

  const {
    isLoading: loadingUserActivity,
    data: defaultData,
    refetch: unitActivityRefetch,
    isFetching
  } = useGetUnitActivityReportData(params, id as string);

  type HistoryPayload = {
    eui: string;
    startDate: string;
    endDate: string;
  };

  const { mutate: fetchHistory, isPending } = useGetConcatSensorsHistory();

  useEffect(() => {
    const sortedIncidents = Array.isArray(incData)
      ? [...incData].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      : incData;

    updateFilters({
      allIncidents: sortedIncidents,
      loadingIncidents: loadingIncidents
    });
  }, [incData, loadingIncidents]);

  const getUnits = (): any[] | undefined => {
    if (!unitListRaw || unitListRaw?.length === 0) {
      return [];
    }
    if (unitListRaw && unitListRaw?.length > 0) {
      const units = unitListRaw.map((data: any) => ({
        value: Number(data.unit),
        label: `Unit ${data.unit} - ${data.description}`,
        tstatEUI: data.tstatEUI
      }));

      units.sort((a: any, b: any) => Number(a.value) - Number(b.value));
      return units;
    }
  };

  useEffect(() => {
    if (loadingUnits) {
      setFilterLoading(true);
      hasProcessedRef.current = false;
      return;
    }

    if (unitListRaw?.length === 0 && !loadingUnits) {
      setFilterLoading(false);
      return;
    }

    if (filters.fromOverview && filters.unit && !hasProcessedRef.current) {
      hasProcessedRef.current = true;
      updateFilters({ fromOverview: false });
      return;
    }

    if (!filters.fromOverview && filters.unit && !hasProcessedRef.current && loadingUnits) {
      hasProcessedRef.current = true;
      updateFilters({ unit: '' });
      return;
    }

    if (unitListRaw && unitListRaw?.length > 0 && !filters.unit && !hasProcessedRef.current) {
      const firstUnit = getUnits()?.[0]?.value;
      hasProcessedRef.current = true;
      updateFilters({ unit: firstUnit });
    }
  }, [loadingUnits, unitListRaw, filters.unit, filters.fromOverview]);

  useEffect(() => {
    if (filters.unit && unitListRaw && unitListRaw?.length > 0) {
      const selectedUnit = unitListRaw.find((u) => Number(u.unit) === Number(filters.unit));

      if (selectedUnit) {
        // Clear old data when starting new request to prevent showing stale data
        setData([]);

        if (selectedUnit.protocolType === 'LORAWAN') {
          const tstatPayload: HistoryPayload | null = selectedUnit?.tstatEUI
            ? {
                eui: selectedUnit.tstatEUI,
                startDate: moment(filters.startDate ?? lastWeek.toDate()).format('YYYY-MM-DD HH:mm:ss'),
                endDate: moment(filters.endDate ?? now.toDate()).format('YYYY-MM-DD HH:mm:ss')
              }
            : null;

          if (tstatPayload) {
            fetchHistory(tstatPayload, {
              onSuccess: (response) => {
                const tstatData = response.data?.map((item: any) => ({
                  ...item,
                  avgTemp: item?.avgTemp,
                  setTemp: item?.setTemp,
                  supplyTemp: item?.supplyTemp,
                  avgHumid: item?.humidity || null,
                  createdAt: item?.createdAt,
                  status: item?.status || item?.temperatureControlStatus || null
                }));
                setData(tstatData);
                setFilterLoading(false);
              },
              onError: () => {
                setFilterLoading(false);
              }
            });
          } else {
            setFilterLoading(false);
          }
        } else if (selectedUnit.protocolType === 'MODBUS') {
          unitActivityRefetch().finally(() => setFilterLoading(false));
        } else {
          setFilterLoading(false);
        }
      } else {
        setFilterLoading(false);
      }
    } else {
      setFilterLoading(false);
    }
  }, [filters.unit, filters.sortPeriod, filters.startDate, filters.endDate, filters.filterPeriod, unitListRaw]);

  useEffect(() => {
    if (defaultData) {
      setData(defaultData);
      setOpenSnackbar(true);
    }
  }, [defaultData]);

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpenSnackbar(false);
  };

  const columns = React.useMemo(
    () =>
      [
        {
          Header: 'Date Time',
          accessor: 'createdAt',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return (
              <Stack>
                {values.createdAt ? (
                  <Typography variant="subtitle1">
                    {moment(values.createdAt)
                      .tz(siteData && siteData?.dlcType === DLC_TYPE.DLC3 ? timeZone : 'UTC')
                      .format(TimeFormat)}
                  </Typography>
                ) : (
                  '-'
                )}
              </Stack>
            );
          }
        },
        {
          Header: 'Unit ID',
          accessor: 'unitId',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return (
              <Stack>
                {values.unitId ? (
                  <Typography variant="subtitle1">{capitalizeFirstLetter(values.unitId.toString())}</Typography>
                ) : filters.unit ? (
                  filters.unit
                ) : (
                  '-'
                )}
              </Stack>
            );
          }
        },
        {
          Header: 'Mode',
          accessor: 'mode',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.mode ? <Typography variant="subtitle1">{capitalizeFirstLetter(values.mode)}</Typography> : '-';
          }
        },
        {
          Header: 'Status',
          accessor: 'status',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.status ? <Typography variant="subtitle1">{values.status}</Typography> : '-';
          }
        },
        {
          Header: 'Current Temp',
          accessor: 'avgTemp',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.avgTemp ? <Typography variant="subtitle1">{values.avgTemp.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Set Temp',
          accessor: 'setTemp',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.setTemp ? <Typography variant="subtitle1">{values.setTemp.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Supply Temp',
          accessor: 'supplyTemp',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.supplyTemp ? <Typography variant="subtitle1">{values.supplyTemp.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Cut In / Off Type',
          accessor: 'cut_event_type',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;

            return values?.cut_event_type === 'cut_off_cool' ? (
              <Typography variant="subtitle1">Cool Cut Off</Typography>
            ) : values?.cut_event_type === 'cut_off_heat' ? (
              <Typography variant="subtitle1">Heat Cut Off</Typography>
            ) : values?.cut_event_type === 'cut_in_heat' ? (
              <Typography variant="subtitle1">Heat Cut In</Typography>
            ) : values?.cut_event_type === 'cut_in_cool' ? (
              <Typography variant="subtitle1">Cool Cut In</Typography>
            ) : (
              '-'
            );
          }
        },
        {
          Header: 'Humidity',
          accessor: (row: any) => {
            return row?.humidity;
          },
          Cell: ({ value }: { value: number }) => {
            return value ? <Typography variant="subtitle1">{value.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Outside Humidity',
          accessor: (row: any) => {
            return row?.outsideHumid;
          },
          Cell: ({ value }: { value: number }) => {
            return value ? <Typography variant="subtitle1">{value.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Outside Temp',
          accessor: 'outsideTemp',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.outsideTemp ? <Typography variant="subtitle1">{values.outsideTemp.toFixed(1)}</Typography> : '-';
          }
        },
        {
          Header: 'Override',
          accessor: 'override',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            return values?.override ? <Typography variant="subtitle1">{values.override}</Typography> : '-';
          }
        },

        {
          Header: 'Demand Management',
          accessor: 'demand_managed',
          Cell: ({ row }: { row: Row }) => {
            const { values } = row;
            if (values?.demand_managed === null || values?.demand_managed === undefined || values?.demand_managed === '') {
              return <Typography variant="subtitle1">-</Typography>;
            }
            return values?.demand_managed ? (
              <Typography variant="subtitle1">On</Typography>
            ) : (
              <Typography variant="subtitle1">Off</Typography>
            );
          }
        }
      ] as Column[],
    [theme, filters.sortPeriod, filters.unit]
  );

  if (loadingUnits) {
    return (
      <Box sx={{ p: 5, height: '60vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <CustomCan a={Subjects.REPORT_UNIT_ACTIVITY} I={Actions.read} isForbidden={false}>
      <MainCard
        border={true}
        content={false}
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Snackbar
          open={openSnackbar}
          autoHideDuration={null}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert onClose={handleCloseSnackbar} severity="info" sx={{ width: '100%' }}>
            Reports are generated to the site located timezone ({siteData?.serverTimezone})
          </Alert>
        </Snackbar>

        <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
          <TableWrapper>
            <TableComponent
              siteData={siteData}
              columns={columns}
              data={data || []}
              isDataLoading={loadingUserActivity || isFetching || isPending}
              rows={data?.length || 0}
              unitList={!loadingUnits ? getUnits() : []}
              loadingUnits={loadingUnits}
              filterLoading={filterLoading}
              setFilterLoading={setFilterLoading}
            />
          </TableWrapper>
        </Grid>
      </MainCard>
    </CustomCan>
  );
};

export default UnitActivityReportView;
