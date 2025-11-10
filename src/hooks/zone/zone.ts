import { UseQueryResult, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CreateZone, DeleteZone, EditZone, GetZones } from 'api/zone/zone';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, UseParams } from 'types/common';
import { QueryKeys } from 'types/query-keys';
import { Zone } from 'types/zone';

export const useGetZone = (params: UseParams): UseQueryResult<PaginatedResponse<Zone>> => {
  return useQuery({
    queryKey: [QueryKeys.ZONE],
    queryFn: async () => {
      const response = await GetZones(params);
      return response;
    }
  });
};

export const useDeleteZone = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteZone(id);
    },
    onSuccess() {
      enqueueSnackbar('Zone deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ZONE] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete zone', { variant: 'error' });
    }
  });
};

export const useCreateZone = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Zone) => {
      return CreateZone(payload);
    },
    onSuccess() {
      enqueueSnackbar('Zone Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ZONE] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to create zone', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to create zone', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to create zone', { variant: 'error' });
      }
    }
  });
};

export const useEditZone = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Zone }) => {
      return EditZone(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Zone Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ZONE] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to create zone', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to create zone', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to create zone', { variant: 'error' });
      }
    }
  });
};
