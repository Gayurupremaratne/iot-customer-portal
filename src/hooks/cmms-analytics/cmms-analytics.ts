import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { GetActiveSRs, GetCMMSAnalytics, GetCMMSResolutions, GetCMMSTimeline } from 'api/cmms-analytics/cmms-analytics';
import {
  ActiveServiceRequest,
  ActiveSRsQueryDTO,
  CMMSResolutionResponse,
  CMMSQueryDTO,
  CMMSTimelineResponse,
  CMMSAnalyticsResponse
} from 'types/cmms-analytics';
import { PaginatedResponse } from 'types/common';
import { QueryKeys } from 'types/query-keys';

export const useCMMSAnalytics = (queries: CMMSQueryDTO): UseQueryResult<CMMSAnalyticsResponse> => {
  return useQuery({
    queryKey: [QueryKeys.CMMS_ANALYTICS, queries.host_name, queries.end_date, queries.start_date],
    queryFn: async () => {
      const response = await GetCMMSAnalytics(queries);
      return response?.data;
    }
  });
};

export const useCMMSTimeline = (queries: CMMSQueryDTO): UseQueryResult<CMMSTimelineResponse> => {
  return useQuery({
    queryKey: [QueryKeys.CMMS_TIMELINE],
    queryFn: async () => {
      const response = await GetCMMSTimeline(queries);
      return response?.data;
    }
  });
};

export const useCMMSResolution = (queries: CMMSQueryDTO): UseQueryResult<CMMSResolutionResponse> => {
  return useQuery({
    queryKey: [QueryKeys.CMMS_RESOLUTIONS],
    queryFn: async () => {
      const response = await GetCMMSResolutions(queries);
      return response?.data;
    }
  });
};

export const useGetActiveSRs = (queries: ActiveSRsQueryDTO): UseQueryResult<PaginatedResponse<ActiveServiceRequest>> => {
  return useQuery({
    queryKey: [QueryKeys.CMMS_ACTIVE_SRS],
    queryFn: async () => {
      const response = await GetActiveSRs(queries);
      return response;
    }
  });
};
