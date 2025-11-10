'use client';

import CustomCan from '@components/casl/CustomCan';
import {
  CloseCircle,
  Danger,
  Drop,
  InfoCircle,
  Location,
  LocationCross,
  LocationMinus,
  LocationSlash,
  LocationTick,
  Timer
} from 'iconsax-react';
import { Actions, Subjects } from 'types/user-permissions';
import SiteStatsCard from './components/SiteStatsCard';
import { Box, Divider, Stack, Typography, useTheme } from '@mui/material';
import { UseGetSiteAnalytics, UseGetSiteAnalyticsUnitCounts, useWorkorderCount } from 'hooks/site-analytics/site-analytics';
import React, { useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { InitializeSocketWithHandlers } from 'utils/webSocketInitializer';
import { useAuthStore } from 'store/auth';
import { WS_PORTAL_SITE_ANALYTICS, WS_PORTAL_SITE_ANALYTICS_EVENT } from './constants/sockets';
import CircularWithPath from '@components/@extended/progress/CircularWithPath';
import WorkOrderAnalytics from './components/WorkOrderAnalytics';
import { FilterComponent } from './components/FilterComponent';
import ActiveIncidents from './components/ActiveIncidents';
import StatsCard from './components/StatsCard';
import { formatToStartOfMinuteUTC } from 'views/analytics/timeFormatter';
import { useTableFilters } from 'hooks/useTableFilters';
import SitesOverview from './components/SitesOverview';

const SiteAnalytics = () => {
  const { user } = useAuthStore.getState();
  const theme = useTheme();

  const PORTAL_API_KEY = process.env.PORTAL_API_KEY || '';
  const PORTAL_WS_URL = process.env.PORTAL_WS_URL || '';

  const [portalErrorMessage, setPortalErrorMessage] = useState<string | null>(null);
  const [isPortalSocketConnected, setIsPortalSocketConnected] = useState<boolean>(false);
  const [portalSocket, setPortalSocket] = useState<Socket | null>(null);
  const [wsSiteAnalyticsData, setWsSiteAnalyticsData] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { filters } = useTableFilters('site-analytics');

  const { data: siteAnalyticsData, isLoading: isSiteAnalyticsLoading } = UseGetSiteAnalytics();
  const { data: siteAnalyticsUnitCountsData, isLoading: isSiteAnalyticsUnitCountsLoading } = UseGetSiteAnalyticsUnitCounts();

  useEffect(() => {
    if (siteAnalyticsData && !wsSiteAnalyticsData) {
      setLastUpdated(new Date());
    }
  }, [siteAnalyticsData, wsSiteAnalyticsData]);

  useEffect(() => {
    const cleanups: (() => void)[] = [];

    if (PORTAL_WS_URL && PORTAL_API_KEY) {
      const { socket, cleanup } = InitializeSocketWithHandlers({
        siteId: '',
        userId: user?.id || '',
        apiKey: PORTAL_API_KEY,
        wsUrl: PORTAL_WS_URL,
        event: WS_PORTAL_SITE_ANALYTICS_EVENT,
        onStatusChange: (status: string, errorMsg: string) => {
          setIsPortalSocketConnected(status === 'connected');
          if (errorMsg) {
            setPortalErrorMessage(errorMsg);
            console.error(portalErrorMessage);
          } else if (status === 'connected') {
            setPortalErrorMessage(null);
          }
        }
      });

      setPortalSocket(socket);
      cleanups.push(cleanup);
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [user?.id, PORTAL_API_KEY, PORTAL_WS_URL, siteAnalyticsData]);

  const { data: imsAnalyticsData, refetch: refetchIMSAnalytics } = useWorkorderCount({
    createdStart: formatToStartOfMinuteUTC(filters.startDate),
    createdEnd: formatToStartOfMinuteUTC(filters.endDate),
    hostName: filters.site,
    organizationId: filters.organizationId,
    createdBy: filters.createdBy
  });

  useEffect(() => {
    refetchIMSAnalytics();
  }, [filters.startDate, filters.endDate, filters.site, filters.organizationId, filters.createdBy]);

  useEffect(() => {
    if (portalSocket && isPortalSocketConnected) {
      const debounceDelay = 500;
      const debounceTimer = setTimeout(() => {
        portalSocket.emit(WS_PORTAL_SITE_ANALYTICS);
      }, debounceDelay);

      const handleSiteAnalyticsData = (data: any) => {
        setWsSiteAnalyticsData(data);
        setLastUpdated(new Date());
      };

      portalSocket.on(WS_PORTAL_SITE_ANALYTICS_EVENT, handleSiteAnalyticsData);

      return () => {
        clearTimeout(debounceTimer);
        portalSocket.off(WS_PORTAL_SITE_ANALYTICS_EVENT, handleSiteAnalyticsData);
      };
    }
  }, [portalSocket, isPortalSocketConnected]);

  // merge api with websocket
  const finalSiteAnalyticsData = React.useMemo(() => {
    if (wsSiteAnalyticsData) {
      return wsSiteAnalyticsData;
    }

    return siteAnalyticsData;
  }, [siteAnalyticsData, wsSiteAnalyticsData]);

  // format last updated time
  const formatLastUpdated = (date: Date | null) => {
    if (!date) {
      return 'Never';
    }

    return date.toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  return (
    <CustomCan a={Subjects.SITE} I={Actions.read} isForbidden={true}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 36
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
            <Typography variant="caption" color="textSecondary">
              Last updated at: {formatLastUpdated(lastUpdated)}
            </Typography>
          </div>
        </div>

        {isSiteAnalyticsLoading || isSiteAnalyticsUnitCountsLoading ? (
          <Box sx={{ p: 5 }}>
            <Stack direction="row" justifyContent="center">
              <CircularWithPath />
            </Stack>
          </Box>
        ) : finalSiteAnalyticsData ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <SiteStatsCard
                title={'All Sites'}
                value={finalSiteAnalyticsData?.all || 0}
                icon={<Location color={theme.palette.primary.main} variant="Bold" />}
                color={theme.palette.primary.main}
                siteStatus={undefined}
              />
              <SiteStatsCard
                title={'Online Sites'}
                value={finalSiteAnalyticsData?.online || 0}
                icon={<LocationTick color={theme.palette.success.main} variant="Bold" />}
                color={theme.palette.success.main}
                siteStatus={1}
              />
              <SiteStatsCard
                title={'Pending Sites'}
                value={finalSiteAnalyticsData?.pending || 0}
                icon={<Timer color={theme.palette.warning.main} variant="Bold" />}
                color={theme.palette.warning.main}
                siteStatus={3}
              />

              <SiteStatsCard
                title={'Offline Sites'}
                value={finalSiteAnalyticsData?.offline || 0}
                icon={<LocationCross color={theme.palette.error.main} variant="Bold" />}
                color={theme.palette.error.main}
                siteStatus={0}
              />
              <SiteStatsCard
                title={'Inactive Sites'}
                value={finalSiteAnalyticsData?.inactive || 0}
                icon={<LocationSlash color={theme.palette.text.secondary} variant="Bold" />}
                color={theme.palette.text.disabled}
                siteStatus={4}
              />
              <SiteStatsCard
                title={'Stale Sites'}
                value={finalSiteAnalyticsData?.link || 0}
                icon={<LocationMinus color={theme.palette.success.main} variant="Outline" />}
                color={theme.palette.success.main}
                siteStatus={5}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <SiteStatsCard
                title={'Offline Units'}
                value={siteAnalyticsUnitCountsData?.offlineUnits || 0}
                icon={<CloseCircle color={theme.palette.error.main} variant="Outline" />}
                color={theme.palette.error.main}
                filterKey={'offline'}
              />
              <SiteStatsCard
                title={'Critical'}
                value={siteAnalyticsUnitCountsData?.greater5Units || 0}
                icon={<InfoCircle color={theme.palette.error.main} variant="Outline" />}
                color={theme.palette.error.main}
                filterKey={'greater5'}
              />
              <SiteStatsCard
                title={'Warning'}
                value={siteAnalyticsUnitCountsData?.greater2Units || 0}
                icon={<InfoCircle color={theme.palette.warning.main} variant="Outline" />}
                color={theme.palette.warning.main}
                filterKey={'greater2'}
              />
              <SiteStatsCard
                title={'Humidity'}
                value={siteAnalyticsUnitCountsData?.humidityGreater65Units || 0}
                icon={<Drop color={theme.palette.warning.main} variant="Outline" />}
                color={theme.palette.warning.main}
                filterKey={'humidityGreater65'}
              />
            </div>
            <SitesOverview />
            <Divider />
            <Typography variant="h3">Work Order</Typography>
            <FilterComponent />
            <div style={{ display: 'flex', flexDirection: 'row', gap: 16 }}>
              <StatsCard
                title={'Active'}
                value={String(imsAnalyticsData?.activeIncidentCount ?? '0')}
                deviation={`${imsAnalyticsData?.priorityCounts?.P1 ?? 0} P1, ${imsAnalyticsData?.priorityCounts?.P2 ?? 0} P2, ${imsAnalyticsData?.priorityCounts?.P3 ?? 0} P3`}
                icon={<Danger color={theme.palette.error.main} variant="Bold" />}
                onClick={() => {
                  const activeIncidentsElement = document.getElementById('active-incidents');
                  if (activeIncidentsElement) {
                    activeIncidentsElement.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              />
            </div>
            <WorkOrderAnalytics />
            <div id="active-incidents">
              <ActiveIncidents />
            </div>
          </>
        ) : (
          <Stack alignItems="center">
            <Typography variant="body2" color="textSecondary">
              No Summary Data
            </Typography>
          </Stack>
        )}
      </div>
    </CustomCan>
  );
};

export default SiteAnalytics;
