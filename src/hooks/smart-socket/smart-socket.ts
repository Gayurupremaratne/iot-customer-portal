import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import {
  GetSmartSockets,
  GetSmartSocketEnergy,
  SendSingleDownlink,
  SendMultipleDownlinks,
  GetSmartSocketTypes,
  DeleteSmartSocket
} from 'api/smart-socket/smart-socket';
import {
  MultipleSmartSocketDownlinksParams,
  SmartSocket,
  SmartSocketDownlinkParams,
  SmartSocketEnergyParams,
  SmartSocketParams,
  SmartSocketType,
  SmartSocketEnergy
} from 'types/smart-socket';
import { QueryKeys } from 'types/query-keys';
import { enqueueSnackbar } from 'notistack';

export const useGetSmartSockets = (params: SmartSocketParams): UseQueryResult<SmartSocket[]> => {
  return useQuery({
    queryKey: [QueryKeys.SMART_SOCKET, params.typeId],
    queryFn: async () => {
      const response = await GetSmartSockets(params);
      return response;
    },
    refetchOnWindowFocus: false
  });
};

export const useGetSmartSocketEnergy = (smartSocketParams: SmartSocketEnergyParams): UseQueryResult<SmartSocketEnergy> => {
  return useQuery({
    queryKey: [QueryKeys.SMART_SOCKET_ENERGY, smartSocketParams.hostname],
    queryFn: async () => {
      const response = await GetSmartSocketEnergy(smartSocketParams);
      return response;
    }
  });
};

export const useSendSingleDownlink = () => {
  return useMutation({
    mutationFn: async ({ payload }: { payload: SmartSocketDownlinkParams }) => {
      return { data: await SendSingleDownlink(payload) };
    },
    onSuccess: () => {
      enqueueSnackbar('Smart socket downlink sent successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.message || 'Failed to send smart socket downlink', { variant: 'error' });
    }
  });
};

export const useSendMultipleDownlinks = () => {
  return useMutation({
    mutationFn: async ({ payload }: { payload: MultipleSmartSocketDownlinksParams }) => {
      return { data: await SendMultipleDownlinks(payload) };
    },
    onSuccess: () => {
      enqueueSnackbar('Smart socket downlink sent successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.message || 'Failed to send smart socket downlink', { variant: 'error' });
    }
  });
};

export const useGetSmartSocketTypes = (): UseQueryResult<SmartSocketType[]> => {
  return useQuery({
    queryKey: [QueryKeys.SMART_SOCKET_TYPES],
    queryFn: async () => {
      const response = await GetSmartSocketTypes();
      return response;
    },
    refetchOnWindowFocus: false
  });
};

export const useDeleteSmartSocket = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (deviceEUI: string) => {
      return { data: await DeleteSmartSocket(deviceEUI) };
    },
    onSuccess: () => {
      enqueueSnackbar('Smart socket deleted successfully', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SMART_SOCKET] });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.message || 'Failed to delete smart socket', { variant: 'error' });
    }
  });
};
