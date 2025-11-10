import { UseQueryResult, useQuery } from '@tanstack/react-query';
import { GetNotifications } from 'api/notification/notification';
import { PaginatedResponse, UseParams } from 'types/common';
import { Notification } from 'types/notification';
import { QueryKeys } from 'types/query-keys';

export const useGetNotifications = (params: UseParams): UseQueryResult<PaginatedResponse<Notification>> => {
  return useQuery({
    queryKey: [QueryKeys.NOTIFICATION, params],
    queryFn: async () => {
      const response = await GetNotifications(params);
      return response;
    }
  });
};
