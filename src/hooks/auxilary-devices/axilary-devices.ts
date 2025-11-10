import { useMutation, useQuery, UseQueryResult, useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';
import { enqueueSnackbar } from 'notistack';
import { AuxilaryDeviceParams, CreateAuxilaryDevice, GeneratorInfo, GetAuxilaryDeviceParams } from 'types/generator';
import {
  createAuxilaryDevice,
  DeleteAuxilaryDevice,
  EditAuxilaryDevice,
  GetAuxilaryDeviceByApplicationId,
  GetAuxilaryDeviceInfo
} from 'api/auxilary-device/axilary-device';

export const useCreateAuxilaryDevice = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ payload }: { payload: CreateAuxilaryDevice }) => {
      return { data: await createAuxilaryDevice(payload) };
    },
    onSuccess(_res) {
      enqueueSnackbar('Device Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.GENERATOR_INFO] });
      client.invalidateQueries({ queryKey: [QueryKeys.SMART_SOCKET] });
    },
    onError: (error: any) => {
      enqueueSnackbar(error.response.data.message || 'Failed to create device', { variant: 'error' });
    }
  });
};

export const useEditAuxilaryDevice = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ deviceEUI, payload }: { deviceEUI: string; payload: CreateAuxilaryDevice }) => {
      return {
        data: await EditAuxilaryDevice(deviceEUI, payload)
      };
    },
    onSuccess(_res) {
      enqueueSnackbar('Auxilary Device Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.GENERATOR_INFO] });
    },
    onError: () => {
      enqueueSnackbar('Failed to update auxilary device', { variant: 'error' });
    }
  });
};

export const useDeleteAuxilaryDevice = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ devEUI }: { devEUI: string }) => {
      return { data: await DeleteAuxilaryDevice(devEUI) };
    },
    onSuccess(_res) {
      enqueueSnackbar('Device deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.GENERATOR_INFO] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete device', { variant: 'error' });
    }
  });
};

export const UseGetAuxilaryDeviceInfo = (payload: AuxilaryDeviceParams): UseQueryResult<CreateAuxilaryDevice> => {
  return useQuery({
    queryKey: [QueryKeys.AUXILARY_DEVICE_INFO],
    queryFn: async () => {
      const response = await GetAuxilaryDeviceInfo(payload);
      return response;
    }
  });
};

export const useGetAuxilaryDeviceByApplicationId = (payload: GetAuxilaryDeviceParams): UseQueryResult<GeneratorInfo> => {
  return useQuery({
    queryKey: [QueryKeys.GENERATOR_INFO],
    queryFn: async () => {
      const response = await GetAuxilaryDeviceByApplicationId(payload);
      return response?.data;
    }
  });
};
