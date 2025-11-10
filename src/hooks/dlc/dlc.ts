import { UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';
import { GetUnitsByHostName, GetUnitsInfoByHostName, SetOverride } from 'api/dlc/dlc';
import { QueryKeys } from 'types/query-keys';
import { SetOverridePayload, Unit } from 'types/unit';
import { enqueueSnackbar } from 'notistack';

export const useGetUnits = (hostName: string | undefined): UseQueryResult<Unit[]> => {
  return useQuery({
    queryKey: [QueryKeys.UNITS, hostName],
    queryFn: async () => {
      if (hostName) {
        const response = await GetUnitsByHostName(hostName);
        return response.data;
      }
    },
    refetchOnMount: 'always',
    enabled: hostName !== null || undefined
  });
};

export const useGetUnitsForReports = (hostName: string): UseQueryResult<Unit[]> => {
  return useQuery({
    queryKey: [QueryKeys.UNITS],
    queryFn: async () => {
      const response = await GetUnitsByHostName(hostName);
      return response.data;
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });
};

export const useGetUnitInfo = (hostName: string, isDlc2: boolean, enabled: boolean): UseQueryResult<void> => {
  return useQuery({
    queryKey: [QueryKeys.UNITINFO, enabled],
    queryFn: async () => {
      const response = await GetUnitsInfoByHostName(hostName);
      return response;
    },
    refetchOnMount: false,
    staleTime: 60000,
    refetchInterval: 60000,
    enabled: enabled
  });
};

export const useSetOverride = () => {
  return useMutation({
    mutationFn: async ({ hostName, payload }: { hostName: string; payload: SetOverridePayload }) => {
      return SetOverride(hostName, payload);
    },
    onSuccess() {
      enqueueSnackbar('Override set successfully', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to set override', { variant: 'error' });
    }
  });
};
