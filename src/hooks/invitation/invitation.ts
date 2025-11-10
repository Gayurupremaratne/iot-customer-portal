import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { GetInvitations, SendInvitation, ResendInvitation, DeleteInvitation, DownloadInvitations } from 'api/invitation/invitation';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, UseParams } from 'types/common';
import { Invitation } from 'types/invitation';
import { QueryKeys } from 'types/query-keys';

export const useGetInvitations = (payload: UseParams): UseQueryResult<PaginatedResponse<Invitation>> => {
  return useQuery({
    queryKey: [QueryKeys.INVITATION],
    queryFn: async () => {
      const response = await GetInvitations(payload);
      return response;
    }
  });
};

export const useSendInvitation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Invitation) => {
      return SendInvitation(payload);
    },
    onSuccess() {
      enqueueSnackbar('Invitation Sent', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.INVITATION] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.InternalServerError) {
          enqueueSnackbar('Failed to send invitation', { variant: 'error' });
        } else {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to send invitation', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to send invitation', { variant: 'error' });
      }
    }
  });
};

export const useReSendInvitation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Invitation }) => {
      return ResendInvitation(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Invitation Resent', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.INVITATION] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.InternalServerError) {
          enqueueSnackbar('Failed to resend invitation', { variant: 'error' });
        } else if (statusCode && message && statusCode === HttpStatusCode.Forbidden) {
          enqueueSnackbar(message?.message ?? 'Failed to resend invitation', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to resend invitation', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to resend invitation', { variant: 'error' });
      }
    }
  });
};

export const useDeleteInvitation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteInvitation(id);
    },
    onSuccess() {
      enqueueSnackbar('Invitation deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.INVITATION] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.Forbidden) {
          enqueueSnackbar(message?.message ?? 'Failed to delete invitation', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to delete invitation', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to delete invitation', { variant: 'error' });
      }
    }
  });
};

export const useDownloadInvitations = () => {
  return useMutation({
    mutationFn: async () => {
      return DownloadInvitations();
    }
  });
};
