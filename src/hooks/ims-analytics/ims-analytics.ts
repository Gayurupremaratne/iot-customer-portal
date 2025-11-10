import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { GetActiveIncidents, GetIMSAnalytics, GetIMSResolutions, GetIMSTimeline } from 'api/ims-analytics/ims-analytics';
import { PaginatedResponse } from 'types/common';
import {
  ActiveIncident,
  ActiveIncidentsQueryDTO,
  IMSAnalyticsQueryDTO,
  IMSAnalyticsResponse,
  IMSResolutionQueryDTO,
  IMSResolutionResponse,
  IMSTimelineQueryDTO,
  IMSTimelineResponse
} from 'types/ims-analytics';
import { QueryKeys } from 'types/query-keys';

export const useIMSAnalytics = (queries: IMSAnalyticsQueryDTO): UseQueryResult<IMSAnalyticsResponse> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_ANALYTICS, queries.hostName, queries.organizationId, queries.createdEnd, queries.createdStart],
    queryFn: async () => {
      const response = await GetIMSAnalytics(queries);
      return response?.data;
    }
  });
};

export const useIMSTimeline = (queries: IMSTimelineQueryDTO): UseQueryResult<IMSTimelineResponse> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_TIMELINE],
    queryFn: async () => {
      const response = await GetIMSTimeline(queries);
      return response?.data;
    }
  });
};

export const useIMSResolution = (queries: IMSResolutionQueryDTO): UseQueryResult<IMSResolutionResponse> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_RESOLUTIONS],
    queryFn: async () => {
      const response = await GetIMSResolutions(queries);
      return response?.data;
    }
  });
};

export const useGetActiveIncidents = (queries: ActiveIncidentsQueryDTO): UseQueryResult<PaginatedResponse<ActiveIncident>> => {
  return useQuery({
    queryKey: [QueryKeys.IMS_ACTIVE_INCIDENTS],
    queryFn: async () => {
      const response = await GetActiveIncidents(queries);
      return response;
    }
  });
};
