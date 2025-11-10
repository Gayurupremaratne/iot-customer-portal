import { UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';
import { CreateSiteVisitLogs, GetAccessLogs, GetSiteVisitLogs } from 'api/access-log/access-log';
import { AccessLog, AccessLogParams, SiteAccessLogs, SiteLogParams } from 'types/access-log';
import { PaginatedResponse } from 'types/common';
import { QueryKeys } from 'types/query-keys';

export const useGetAccessLogs = (payload: AccessLogParams): UseQueryResult<PaginatedResponse<AccessLog>> => {
  return useQuery({
    queryKey: [QueryKeys.ACCESS_LOGS],
    queryFn: async () => {
      const response = await GetAccessLogs(payload);
      return response;
    },
    enabled: !!payload.endDate && !!payload.startDate && !!payload.hostname
  });
};

export const useGetSiteVisitLogs = (payload: SiteLogParams): UseQueryResult<SiteAccessLogs[]> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_VISIT_LOGS, payload],
    queryFn: async () => {
      const response = await GetSiteVisitLogs(payload);
      return response.data;
    },
    enabled: !!payload.userId && !!payload.endDate && !!payload.startDate
  });
};

export const useCreateSiteVisitLogs = () => {
  return useMutation({
    mutationFn: async (hostName: string) => {
      return CreateSiteVisitLogs(hostName);
    }
  });
};
