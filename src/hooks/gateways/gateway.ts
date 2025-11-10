import { UseQueryResult, useQuery } from '@tanstack/react-query';
import { GetGateways } from 'api/gateway/gateway';
import { PaginatedResponse } from 'types/common';
import { QueryParams } from 'types/device';
import { Gateway } from 'types/gateway';
import { QueryKeys } from 'types/query-keys';

export const useGetGateway = (params: QueryParams): UseQueryResult<PaginatedResponse<Gateway>> => {
  return useQuery({
    queryKey: [QueryKeys.GATEWAY],
    queryFn: async () => {
      const response = await GetGateways(params);
      return response;
    }
  });
};
