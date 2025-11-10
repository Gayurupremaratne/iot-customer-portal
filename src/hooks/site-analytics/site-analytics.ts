import { useQuery, UseQueryResult } from '@tanstack/react-query';
import {
  GetActiveWorkOrders,
  GetSiteAnalytics,
  GetSiteAnalyticsUnitCounts,
  GetSiteOverviewData,
  GetSiteWOrkorderCount,
  GetWorkOrderChartData
} from 'api/site-analytics/site-analytics';
import { PaginatedResponse } from 'types/common';
import { ActiveIncident, ActiveIncidentsQueryDTO, IMSAnalyticsQueryDTO } from 'types/ims-analytics';
import { QueryKeys } from 'types/query-keys';
import { Site } from 'types/site';
import {
  SiteAnalyticsIMSAnalyticsResponse,
  SiteAnalyticsResponse,
  SiteAnalyticsUnitCountsResponse,
  SiteOverviewUseParams,
  WorkOrderChartDataResponse,
  WorkOrderChartDatReqParams
} from 'types/site-analytics';

export const UseGetSiteAnalytics = (): UseQueryResult<SiteAnalyticsResponse> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_ANALYTICS],
    queryFn: async () => {
      const response = await GetSiteAnalytics();
      return response?.data?.data as SiteAnalyticsResponse;
    }
  });
};

export const UseWorkOrderChartData = (params: WorkOrderChartDatReqParams): UseQueryResult<WorkOrderChartDataResponse> => {
  return useQuery({
    queryKey: [QueryKeys.WORK_ORDER_CHART_DATA],
    queryFn: async () => {
      const response = await GetWorkOrderChartData(params);
      return response?.data as WorkOrderChartDataResponse;
    }
  });
};

export const UseGetSiteAnalyticsUnitCounts = (): UseQueryResult<SiteAnalyticsUnitCountsResponse> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_ANALYTICS_UNIT_COUNTS],
    queryFn: async () => {
      const response = await GetSiteAnalyticsUnitCounts();
      return response?.data.data as SiteAnalyticsUnitCountsResponse;
    }
  });
};

export const useGetSiteOverviewData = (payload: SiteOverviewUseParams): UseQueryResult<PaginatedResponse<Site>> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_OVERVIEW_DATA, payload],
    queryFn: async () => {
      const response = await GetSiteOverviewData(payload);
      return response;
    }
  });
};

export const useWorkorderCount = (queries: IMSAnalyticsQueryDTO): UseQueryResult<SiteAnalyticsIMSAnalyticsResponse> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_ANALYTICS, queries.hostName, queries.organizationId, queries.createdEnd, queries.createdStart],
    queryFn: async () => {
      const response = await GetSiteWOrkorderCount(queries);
      console.log('response ->', response?.data.data);
      return response?.data.data as SiteAnalyticsIMSAnalyticsResponse;
    }
  });
};

export const useGetActiveWorkOrders = (queries: ActiveIncidentsQueryDTO): UseQueryResult<PaginatedResponse<ActiveIncident>> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_ACTIVE_INCIDENTS],
    queryFn: async () => {
      const response = await GetActiveWorkOrders(queries);
      return response;
    }
  });
};
