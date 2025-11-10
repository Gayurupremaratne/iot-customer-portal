import { UseQueryResult, useQuery } from '@tanstack/react-query';
import { GetProtocols } from 'api/com-protocol/com-protocol';
import { ComProtocol } from 'types/protocols';
import { QueryKeys } from 'types/query-keys';

export const useGetComProtocols = (): UseQueryResult<ComProtocol[]> => {
  return useQuery({
    queryKey: [QueryKeys.COM_PROTOCOL],
    queryFn: async () => {
      const response = await GetProtocols();
      return response.data;
    }
  });
};
