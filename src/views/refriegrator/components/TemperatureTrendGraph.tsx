'use client';

import { MainCard } from '@components/MainCard';
import { Button, ButtonGroup, Grid, Stack, styled, Typography } from '@mui/material';
import ReactEcharts from 'echarts-for-react';
import { useGetSiteByHostName } from 'hooks/site/site';
import moment from 'moment-timezone';
import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Site } from 'types/site';
import { useGetChartDataByEUI, useExportChartDataByEUI } from 'hooks/refridgerator/refrigerator';
import CircularProgress from '@mui/material/CircularProgress';
import { Socket } from 'socket.io-client';
import { TimeFormat } from 'utils/formatter';

export interface SensorDetailsInner {
  sensorId: string;
  current: number;
  lowest: number;
  highest: number;
  average: number;
  upperLimit: number;
  lowerLimit: number;
  status: string;
  trendData: { time: string; value: number }[];
}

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
  data: {
    id: string;
    createdAt: Date;
    temperature: number;
    upperLimit: number;
    lowerLimit: number;
  }[];
  isDataLoading: boolean;
  setSortPeriodtoProps: (index: string) => void;
  setStartDateToProps: (index: Date | null) => void;
  setEndDatetoProps: (index: Date | null) => void;
  sensorDetails: SensorDetailsInner;
}

interface ChartWrapperProps {
  data: {
    id: string;
    createdAt: Date;
    temperature: number;
    upperLimit: number;
    lowerLimit: number;
  }[];
  sensorDetails: SensorDetailsInner;
  timeZone: string;
  startDate: Date;
  endDate: Date;
}

const browserTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const timeZone = browserTimeZone || 'America/New_York';
const now = moment().tz(timeZone);
const dayBefore = now.clone().subtract(1, 'days');

function ChartComponent({
  siteData,
  data,
  setSortPeriodtoProps,
  setStartDateToProps,
  setEndDatetoProps,
  isDataLoading,
  sensorDetails
}: Props) {
  const timeZone = siteData?.serverTimezone || 'America/New_York';
  const now = moment().tz(timeZone);
  const [selectedButton, setSelectedButton] = useState('1D');
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.toISOString()));
  const [endDate, setEndDate] = useState<Date | null>(new Date(now.toISOString()));

  const buttons = [
    { label: '6H', value: '6H' },
    { label: '12H', value: '12H' },
    { label: '1D', value: '1D' },
    { label: '1W', value: '1W' },
    { label: '2W', value: '2W' },
    { label: '1M', value: '1M' },
    { label: '3M', value: '3M' }
  ];

  const handleButtonClick = (value: string) => {
    setSelectedButton(value);
    let newStartDate: moment.Moment | null = null;

    switch (value) {
      case '6H':
        newStartDate = now.clone().subtract(6, 'hours');
        break;
      case '12H':
        newStartDate = now.clone().subtract(12, 'hours');
        break;
      case '1D':
        newStartDate = now.clone().subtract(1, 'days');
        setSortPeriodtoProps('hour');
        break;
      case '1W':
        newStartDate = now.clone().subtract(1, 'weeks');
        setSortPeriodtoProps('hour');
        break;
      case '2W':
        newStartDate = now.clone().subtract(2, 'weeks');
        setSortPeriodtoProps('hour');
        break;
      case '1M':
        newStartDate = now.clone().subtract(1, 'months');
        setSortPeriodtoProps('hour');
        break;
      case '3M':
        newStartDate = now.clone().subtract(3, 'months');
        setSortPeriodtoProps('hour');
        break;
      default:
        newStartDate = null;
        break;
    }

    const formattedStartDate = newStartDate ? new Date(newStartDate.toISOString()) : null;
    const formattedNow = new Date(now.toISOString());

    setStartDateToProps(formattedStartDate);
    setEndDatetoProps(formattedNow);
    setStartDate(formattedStartDate);
    setEndDate(formattedNow);
  };

  const placeholderData = Array(10).fill({
    id: '',
    createdAt: new Date(),
    temperature: 0,
    upperLimit: 0,
    lowerLimit: 0
  });

  const displayData = isDataLoading ? placeholderData : data;

  return (
    <>
      <Stack spacing={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Stack alignItems="center" direction="column" justifyContent="center" spacing={2} sx={{ p: 2, pb: 0 }}>
          <ButtonGroup variant="text" aria-label="text button group">
            {buttons.map((button) => (
              <Button
                key={button.value}
                onClick={() => handleButtonClick(button.value)}
                style={{
                  color: selectedButton === button.value ? '#A1AEB1' : '#2AA1AF',
                  margin: '0 5px'
                }}
              >
                {button.label}
              </Button>
            ))}
          </ButtonGroup>
        </Stack>
        <Stack sx={{ p: 0, pb: 5 }}>
          <Grid
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              height: '400px',
              position: 'relative'
            }}
          >
            {isDataLoading ? (
              <CircularProgress
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)'
                }}
              />
            ) : (
              <ChartWrapper
                data={displayData}
                sensorDetails={sensorDetails}
                timeZone={timeZone}
                startDate={startDate as Date}
                endDate={endDate as Date}
              />
            )}
          </Grid>
        </Stack>
      </Stack>
    </>
  );
}

function ChartWrapper({ data, sensorDetails, timeZone, startDate, endDate }: ChartWrapperProps) {
  const dates = data.map((item) => moment(item.createdAt).tz(timeZone).format(TimeFormat));

  const startDateStr = moment(startDate).format(TimeFormat);
  const endDateStr = moment(endDate).format(TimeFormat);

  const startValue = dates.find((d) => d >= startDateStr) ?? dates[0];
  const endValue = dates.find((d) => d >= endDateStr) ?? dates[dates.length - 1];

  const currentTempValues = data.map((item) => item.temperature);

  const thresholdLower = sensorDetails.lowerLimit;
  const thresholdUpper = sensorDetails.upperLimit;

  const dataMin = data.length > 0 ? Math.min(...currentTempValues) : thresholdLower;
  const dataMax = data.length > 0 ? Math.max(...currentTempValues) : thresholdUpper;

  const dynamicLowerLimit = Math.floor(Math.min(thresholdLower, dataMin) - 3);
  const dynamicUpperLimit = Math.ceil(Math.max(thresholdUpper, dataMax) + 3);

  const colors = {
    lightBlue: '#3cdfff',
    pink: '#ce3df3',
    dataZoom: '#8392A5',
    red: '#CD5C5C',
    orange: '#F39C12',
    green: '#91CC75',
    legendColor: '#A1AEB1',
    blue: '#3357FF',
    lightRed: '#FBC4AB'
  };

  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      }
    },
    legend: {
      data: ['Temperature Values'],
      top: 10,
      orient: 'horizontal',
      textStyle: {
        color: colors.legendColor
      }
    },
    grid: {
      left: '15%',
      right: '15%',
      bottom: 100
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: 45,
        margin: 10
      }
    },
    yAxis: [
      {
        type: 'value',
        name: 'Temperature',
        position: 'left',
        alignTicks: true,
        axisLine: {
          show: true,
          lineStyle: {
            color: colors.green
          }
        },
        axisLabel: {
          formatter: (value: number) => `${value.toFixed(1)} °F`
        },
        max: dynamicUpperLimit,
        min: dynamicLowerLimit
      }
    ],
    dataZoom: [
      {
        type: 'slider',
        show: true,
        xAxisIndex: [0],
        height: 30,
        bottom: 20,
        handleSize: '100%',
        brushSelect: true,
        startValue: startValue,
        endValue: endValue,
        textStyle: {
          color: colors.dataZoom,
          fontSize: 10
        },
        handleIcon:
          'path://M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
        dataBackground: {
          areaStyle: {
            color: colors.dataZoom
          },
          lineStyle: {
            opacity: 0.8,
            color: colors.dataZoom
          }
        }
      },
      {
        type: 'inside',
        xAxisIndex: [0],
        start: 0,
        end: 100
      }
    ],
    series: [
      {
        name: 'Temperature Values',
        data: currentTempValues,
        yAxisIndex: 0,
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
        name: 'Upper Threshold',
        type: 'line',
        data: Array(dates.length).fill(thresholdUpper),
        itemStyle: {
          color: colors.red
        },
        lineStyle: {
          width: 1,
          type: 'dashed'
        }
      },
      {
        name: 'Lower Threshold',
        type: 'line',
        data: Array(dates.length).fill(thresholdLower),
        itemStyle: {
          color: colors.red
        },
        lineStyle: {
          width: 1,
          type: 'dashed'
        }
      }
    ]
  };

  return <ReactEcharts option={option} style={{ width: '100%', height: '400px' }} />;
}

interface TemperatureTrendGraphProps {
  sensorDetails: SensorDetailsInner;
  socket: Socket | null;
}

const TemperatureTrendGraph = ({ sensorDetails, socket }: TemperatureTrendGraphProps) => {
  const { id } = useParams();
  const { data: siteData } = useGetSiteByHostName(id as string);
  const [isExporting, setIsExporting] = useState(false);

  const [sortPeriod, setSortPeriod] = useState<string>('hour');
  const [startDate, setStartDate] = useState<Date | null>(new Date(dayBefore.toISOString()));
  const [endDate, setEndDate] = useState<Date | null>(new Date(now.toISOString()));
  const [liveData, setLiveData] = useState<{ id: string; createdAt: Date; temperature: number }[]>([]);

  const startDateStr = startDate ? startDate.toISOString() : '';
  const endDateStr = endDate ? endDate.toISOString() : '';

  const { data: chartData, isLoading } = useGetChartDataByEUI(sensorDetails?.sensorId ?? '', startDateStr, endDateStr);
  const exportQuery = useExportChartDataByEUI(sensorDetails?.sensorId ?? '', startDateStr, endDateStr, timeZone);

  useEffect(() => {
    if (!socket || !sensorDetails?.sensorId) {
      return;
    }

    const handleLiveUpdate = (data: any) => {
      if (data && data.devEUI === sensorDetails.sensorId) {
        setLiveData((prev) => [
          ...prev,
          {
            id: `${Date.now()}`,
            createdAt: new Date(data.createdAt || new Date()),
            temperature: data.temperature
          }
        ]);
      }
    };

    socket.on('sensorDataUpdate', handleLiveUpdate);

    return () => {
      socket.off('sensorDataUpdate', handleLiveUpdate);
    };
  }, [socket, sensorDetails?.sensorId]);

  useEffect(() => {
    if (socket && sensorDetails?.sensorId) {
      socket.emit('subscribeToChartData', {
        deviceTag: 'REFRIGERATOR',
        eui: sensorDetails.sensorId
      });
    }
  }, [socket, sensorDetails?.sensorId]);

  const combinedData = [...(chartData || []), ...liveData].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  const handleExport = async () => {
    if (!sensorDetails?.sensorId) {
      return;
    }
    setIsExporting(true);
    try {
      const result = await exportQuery.refetch();
      const blobUrl = result.data;

      if (blobUrl) {
        const eui = sensorDetails.sensorId;
        const now = new Date();
        const timestamp = now.toISOString().replace(/[:.]/g, '-').replace('T', '_').split('Z')[0];

        const filename = `${eui}_temperature-trend_${timestamp}.xlsx`;

        const link = document.createElement('a');
        link.href = blobUrl;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
      }
    } catch (error) {
      console.error('Error exporting data', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <MainCard
      border={true}
      content={false}
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: 5
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 10
        }}
      >
        <Typography variant="h3">Temperature Trend</Typography>
        <Button
          variant="outlined"
          onClick={handleExport}
          disabled={isExporting}
          startIcon={isExporting ? <CircularProgress size={20} color="inherit" /> : null}
        >
          {isExporting ? 'Generating Report...' : 'Download Report'}
        </Button>
      </div>
      <Grid sx={{ display: 'flex', flexDirection: 'column' }}>
        <TableWrapper>
          <ChartComponent
            siteData={siteData}
            data={combinedData}
            key={sortPeriod}
            isDataLoading={isLoading}
            setSortPeriodtoProps={setSortPeriod}
            setStartDateToProps={setStartDate}
            setEndDatetoProps={setEndDate}
            sensorDetails={sensorDetails}
          />
        </TableWrapper>
      </Grid>
    </MainCard>
  );
};

export default TemperatureTrendGraph;
