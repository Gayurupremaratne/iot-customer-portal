import { UseQueryResult, useQuery } from '@tanstack/react-query';
import { GetAlertType } from 'api/alert/alert';
import { AlertType } from 'types/alert';
import { QueryKeys } from 'types/query-keys';

export const useGetAlertType = (): UseQueryResult<AlertType[]> => {
  return useQuery({
    queryKey: [QueryKeys.ALERT_TYPE],
    queryFn: async () => {
      const response = await GetAlertType();
      return response.data;
    }
  });
};
