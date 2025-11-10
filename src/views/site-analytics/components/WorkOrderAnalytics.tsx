'use client';

import { MainCard } from '@components/MainCard';
import { Box, Button, ButtonGroup, CircularProgress, Divider, Grid, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useEffect, useMemo, useRef, useState } from 'react';
import ReactEcharts from 'echarts-for-react';
import { UseWorkOrderChartData } from 'hooks/site-analytics/site-analytics';
import { WorkOrderChartDatReqParams } from 'types/site-analytics';
import { capitalizeFirstLetter } from 'utils/formatter';
import { NoDataCard } from '@components/NoData';
import { useTableFilters } from 'hooks/useTableFilters';

const WorkOrderAnalytics = () => {
  const theme = useTheme();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const { filters } = useTableFilters('site-analytics');

  const params: WorkOrderChartDatReqParams = {
    granularity: period,
    startDate: filters.startDate,
    endDate: filters.endDate,
    organization: filters.organizationId,
    site: filters.site
  };

  const {
    data: workOrderChartData,
    isFetching: isWorkOrderChartDataLoading,
    refetch: refetchWorkOrderChartData
  } = UseWorkOrderChartData(params);

  useEffect(() => {
    refetchWorkOrderChartData();
  }, [period, filters.startDate, filters.endDate, filters.organizationId, filters.site]);

  const chartRef = useRef<any>(null);

  const openColor = '#e11d78';
  const underReviewColor = '#f59e0b';
  const inProgressColor = '#06b6d4';
  const closedColor = '#10b981';

  const xAxisLabels = useMemo(() => workOrderChartData?.data?.map((d) => d.xAxis) ?? [], [workOrderChartData]);
  const openSeries = useMemo(() => workOrderChartData?.data?.map((d) => d.OPEN ?? 0) ?? [], [workOrderChartData]);
  const underReviewSeries = useMemo(() => workOrderChartData?.data?.map((d) => d.UNDER_REVIEW ?? 0) ?? [], [workOrderChartData]);
  const inProgressSeries = useMemo(() => workOrderChartData?.data?.map((d) => d.IN_PROGRESS ?? 0) ?? [], [workOrderChartData]);
  const closedSeries = useMemo(() => workOrderChartData?.data?.map((d) => d.CLOSED ?? 0) ?? [], [workOrderChartData]);

  const { yMax, yInterval } = useMemo(() => {
    const allValues = [...openSeries, ...underReviewSeries, ...inProgressSeries, ...closedSeries];
    const maxValue = allValues.length ? Math.max(...allValues) : 0;
    const desiredTicks = 4;
    const rawInterval = Math.max(1, Math.ceil(maxValue / desiredTicks));
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawInterval)));
    const niceInterval = Math.ceil(rawInterval / magnitude) * magnitude;
    const niceMax = niceInterval * desiredTicks;
    return { yMax: niceMax, yInterval: niceInterval };
  }, [openSeries, underReviewSeries, inProgressSeries, closedSeries]);

  const colors = {
    dataZoom: '#8392A5'
  };

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['Total Open', 'Total Under Review', 'Total In Progress', 'Total Closed'],
      textStyle: { color: theme.palette.text.secondary },
      top: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    // toolbox: {
    //   feature: {
    //     saveAsImage: {}
    //   }
    // },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: xAxisLabels
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: yMax,
      interval: yInterval
    },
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
        name: 'Total Open',
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 2
        },
        itemStyle: {
          color: openColor
        },
        areaStyle: {
          color: openColor,
          opacity: 0.3
        },
        data: openSeries
      },
      {
        name: 'Total Under Review',
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 2
        },
        itemStyle: {
          color: underReviewColor
        },
        areaStyle: {
          color: underReviewColor,
          opacity: 0.3
        },
        data: underReviewSeries
      },
      {
        name: 'Total In Progress',
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 2
        },
        itemStyle: {
          color: inProgressColor
        },
        areaStyle: {
          color: inProgressColor,
          opacity: 0.3
        },
        data: inProgressSeries
      },
      {
        name: 'Total Closed',
        type: 'line',
        smooth: true,
        lineStyle: {
          width: 2
        },
        itemStyle: {
          color: closedColor
        },
        areaStyle: {
          color: closedColor,
          opacity: 0.3
        },
        data: closedSeries
      }
    ]
  };

  const handleChange = (value: 'daily' | 'weekly' | 'monthly') => () => setPeriod(value);

  return (
    <MainCard
      border={true}
      content={false}
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        padding: 3
      }}
    >
      <>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.primary" variant="h5">
              Work Order Analytics
            </Typography>
          </Box>
          <ButtonGroup size="small">
            {(['daily', 'weekly', 'monthly'] as const).map((label) => (
              <Button key={label} variant={period === label ? 'contained' : 'outlined'} onClick={handleChange(label)}>
                {capitalizeFirstLetter(label)}
              </Button>
            ))}
          </ButtonGroup>
        </Box>

        <Stack
          sx={{
            position: 'relative',
            flexGrow: 1,
            minHeight: 100,
            p: 0,
            pb: 5
          }}
        >
          {isWorkOrderChartDataLoading && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: 400,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(1px)'
              }}
            >
              <CircularProgress size={60} color="primary" />
            </Box>
          )}
          <Grid
            sx={{
              alignItems: 'center',
              justifyContent: 'center',
              filter: isWorkOrderChartDataLoading ? 'blur(2px)' : 'none'
            }}
          >
            {workOrderChartData?.data?.length && workOrderChartData?.data?.length > 0 ? (
              <Box
                sx={{
                  height: 400,
                  width: '100%',
                  borderRadius: 1
                }}
              >
                <ReactEcharts ref={chartRef} option={option} style={{ width: '100%', height: '100%' }} />
              </Box>
            ) : (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50px', paddingTop: 10 }}>
                <NoDataCard msg="No Data" />
              </Box>
            )}
          </Grid>
        </Stack>

        <Divider />

        {/* Summary metrics */}
        <Grid container spacing={2} sx={{ mt: 1, mb: 1 }}>
          <Grid item xs={12} md={3}>
            <SummaryMetric value={workOrderChartData?.meta.OPEN ?? 0} label={'Total Open'} color={openColor} />
          </Grid>
          <Grid item xs={12} md={3}>
            <SummaryMetric value={workOrderChartData?.meta.UNDER_REVIEW ?? 0} label="Total Under Review" color={underReviewColor} />
          </Grid>
          <Grid item xs={12} md={3}>
            <SummaryMetric value={workOrderChartData?.meta.IN_PROGRESS ?? 0} label="Total In Progress" color={inProgressColor} />
          </Grid>
          <Grid item xs={12} md={3}>
            <SummaryMetric value={workOrderChartData?.meta.CLOSED ?? 0} label="Total Closed" color={closedColor} />
          </Grid>
        </Grid>
      </>
    </MainCard>
  );
};

export default WorkOrderAnalytics;

interface SummaryMetricProps {
  value: number;
  label: string;
  color: string;
}

const SummaryMetric = ({ value, label, color }: SummaryMetricProps) => {
  return (
    <Box sx={{ textAlign: 'center' }}>
      <Typography variant="h3" sx={{ color }}>
        {value}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
    </Box>
  );
};
