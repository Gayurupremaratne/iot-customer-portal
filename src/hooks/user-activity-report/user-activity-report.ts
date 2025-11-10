import { useMutation, useQuery, UseQueryResult } from '@tanstack/react-query';
import {
  CreateUserActivity,
  GetFilteredActivityLogs,
  GetUnitListByHostName,
  GetUserListByHostName
} from 'api/user-activity-report/user-activity-report';
import { enqueueSnackbar } from 'notistack';
import { QueryKeys } from 'types/query-keys';
import { GetActivityLogParams, UserActivityLogPayload } from 'types/unit-activity-report';

export const useCreateActivityLog = () => {
  return useMutation({
    mutationFn: async (payload: UserActivityLogPayload) => CreateUserActivity(payload),
    onSuccess: () => {
      // enqueueSnackbar('Activity log created', { variant: 'success' });
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Failed to create activity log';
      enqueueSnackbar(message, { variant: 'error' });
    }
  });
};

export const useGetFilteredActivityLogs = (params: GetActivityLogParams): UseQueryResult<any[]> => {
  return useQuery({
    queryKey: [QueryKeys.GET_ALL_ACTIVITY_LOGS, params],
    queryFn: async () => await GetFilteredActivityLogs(params),
    enabled: !!params
  });
};

export const useGetUserListByHostName = (hostName: string, enabled = true) => {
  return useQuery({
    queryKey: [QueryKeys.GET_USER_LIST_BY_HOST_NAME, hostName],
    queryFn: async () => await GetUserListByHostName(hostName),
    enabled: !!hostName && enabled
  });
};

export const useGetUnitListByHostName = (hostName: string, enabled = true) => {
  return useQuery({
    queryKey: [QueryKeys.GET_UNIT_LIST_BY_HOST_NAME, hostName],
    queryFn: async () => await GetUnitListByHostName(hostName),
    enabled: !!hostName && enabled
  });
};
