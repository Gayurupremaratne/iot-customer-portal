'use client';

import CustomCan from '@components/casl/CustomCan';
import { Clock, Danger, Diagram, TickCircle } from 'iconsax-react';
import { useEffect, useState } from 'react';
import { Actions, Subjects } from 'types/user-permissions';
import { FilterComponent } from './components/FilterComponent';
import StatsCard from './components/StatsCard';
import { TimelineStatus } from './constants/ims-constants';
import ResolutionStage from './components/ResolutionStage';
import { Box, Grid, Stack, Typography } from '@mui/material';
import CircularWithPath from '@components/@extended/progress/CircularWithPath';
import { useCMMSAnalytics, useCMMSResolution, useCMMSTimeline } from 'hooks/cmms-analytics/cmms-analytics';
import ActiveSRs from './components/ActiveSR';
import SRTimeline from './components/SRTimeline';
import { useQueryClient } from '@tanstack/react-query';
import { useCdcNotifications } from 'hooks/dashboard-sockets/web-sockets';
import { DashboardRooms } from './constants/sockets';
import { QueryKeys } from 'types/query-keys';
import { formatToStartOfMinuteUTC } from './timeFormatter';
import { useTableFilters } from 'hooks/useTableFilters';

const CMMSAnalytics = () => {
  const [selectedStatus, setSelectedStatus] = useState<keyof typeof TimelineStatus | null>(null);
  const { filters } = useTableFilters('analytics');
  const client = useQueryClient();

  // Invalidate the queries when notification comes in
  useCdcNotifications({
    roomId: DashboardRooms.CMMS,
    onMessage: () => {
      client.invalidateQueries({ queryKey: [QueryKeys.CMMS_ANALYTICS] });
      client.invalidateQueries({ queryKey: [QueryKeys.CMMS_TIMELINE] });
      client.invalidateQueries({ queryKey: [QueryKeys.CMMS_RESOLUTIONS] });
      client.invalidateQueries({ queryKey: [QueryKeys.CMMS_ACTIVE_SRS] });
    }
  });

  const { data: imsAnalyticsData, refetch: refetchIMSAnalytics } = useCMMSAnalytics({
    host_name: filters.site,
    end_date: formatToStartOfMinuteUTC(filters.endDate),
    start_date: formatToStartOfMinuteUTC(filters.startDate),
    organizationId: filters.organization,
    createdBy: filters.createdBy
  });

  const {
    data: imsTimelineData,
    refetch: refetchIMSTimeLIne,
    isFetching
  } = useCMMSTimeline({
    host_name: filters.site,
    end_date: formatToStartOfMinuteUTC(filters.endDate),
    start_date: formatToStartOfMinuteUTC(filters.startDate),
    organizationId: filters.organization,
    createdBy: filters.createdBy
  });

  const { data: cmmsResolutionData, refetch: refetchCMMSResolution } = useCMMSResolution({
    host_name: filters.site,
    end_date: formatToStartOfMinuteUTC(filters.endDate),
    start_date: formatToStartOfMinuteUTC(filters.startDate),
    organizationId: filters.organization,
    createdBy: filters.createdBy
  });

  const convertMsToTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000); // convert ms to seconds
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }
    return `${seconds}s`;
  };

  const getDeviationText = (value: number | 'NaN' | undefined) => {
    if (value === undefined || value === 0 || value === 'NaN') {
      return '-';
    }
    const abValue = Math.abs(value);
    return `${abValue}% from previous timeframe`;
  };

  const getDeviationDirection = (value: number | 'NaN' | undefined) => {
    if (value === undefined || value === 0 || value === 'NaN') {
      return undefined;
    }
    return value > 0 ? 'up' : 'down';
  };

  useEffect(() => {
    refetchIMSAnalytics();
    refetchIMSTimeLIne();
    refetchCMMSResolution();
  }, [filters.startDate, filters.endDate, filters.site, filters.organization, filters.createdBy]);

  return (
    <CustomCan a={Subjects.INCIDENT} I={Actions.read} isForbidden={true}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 36
        }}
      >
        <FilterComponent type={'cmms'} />

        {imsAnalyticsData ? (
          <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
            <StatsCard
              title={'Average MTTA'}
              value={convertMsToTime(imsAnalyticsData?.current.avg_mtta_ms ?? 0)}
              positive={true}
              deviation={getDeviationText(imsAnalyticsData?.deviation.mtta)}
              icon={<Clock color="#2563eb" variant="Bold" />}
              deviationDirection={getDeviationDirection(imsAnalyticsData?.deviation.mtta)}
            />
            <StatsCard
              title={'Average MTTR'}
              value={convertMsToTime(imsAnalyticsData?.current.avg_mttr_ms ?? 0)}
              positive={false}
              deviation={getDeviationText(imsAnalyticsData?.deviation.mttr)}
              icon={<TickCircle color="#0ca470" variant="Bold" />}
              deviationDirection={getDeviationDirection(imsAnalyticsData?.deviation.mttr)}
            />
            <StatsCard
              title={'Active Service Requests'}
              value={imsAnalyticsData?.current.active_incidents.toString() ?? '0'}
              deviation={''}
              icon={<Danger color="#f59e0b" variant="Bold" />}
            />
            <StatsCard
              title={'SLA Compliance'}
              value={`${(imsAnalyticsData?.current?.sla_compliance ?? 0).toFixed(2)}%`}
              positive={true}
              deviation={getDeviationText(imsAnalyticsData?.deviation.sla_compliance)}
              icon={<Diagram color="#0ca470" variant="Bold" />}
              deviationDirection={getDeviationDirection(imsAnalyticsData?.deviation.sla_compliance)}
            />
          </div>
        ) : (
          <Stack alignItems="center">
            <Typography variant="body2" color="textSecondary">
              No Summary Data
            </Typography>
          </Stack>
        )}

        {isFetching ? (
          <Box sx={{ p: 5 }}>
            <Stack direction="row" justifyContent="center">
              <CircularWithPath />
            </Stack>
          </Box>
        ) : (
          <Grid container spacing={2} sx={{ width: '100%', height: '100%', borderRadius: 2 }}>
            <Grid item xs={12} md={5}>
              <SRTimeline selectedStatus={selectedStatus} setSelectedStatus={setSelectedStatus} response={imsTimelineData} />
            </Grid>
            <Grid item xs={12} md={7}>
              <ResolutionStage response={cmmsResolutionData} />
            </Grid>
          </Grid>
        )}

        <ActiveSRs />
      </div>
    </CustomCan>
  );
};

export default CMMSAnalytics;
