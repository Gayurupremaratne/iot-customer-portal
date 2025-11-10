import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { CreateUser, DeleteUser, DownloadUsers, EditUser, GetMasterOrganizationUsers, GetUser } from 'api/user/user';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, ResponseType } from 'types/common';
import { QueryKeys } from 'types/query-keys';
import { User, UserUseParams } from 'types/user';

export const useGetUser = (payload: UserUseParams): UseQueryResult<PaginatedResponse<User>> => {
  return useQuery({
    queryKey: [QueryKeys.USER],
    queryFn: async () => {
      const response = await GetUser(payload);
      return response;
    },
    enabled: payload.enabled
  });
};

export const useDeleteUser = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return DeleteUser(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('User deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.USER] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete user', { variant: 'error' });
    }
  });
};

export const useCreateUser = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: User) => {
      return CreateUser(payload);
    },
    onSuccess() {
      enqueueSnackbar('User Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.USER] });
    },
    onError: (data: ResponseType) => {
      if (data.data.statusCode === HttpStatusCode.InternalServerError) {
        enqueueSnackbar('Failed to create user', { variant: 'error' });
      } else {
        enqueueSnackbar(data.data.message.message, { variant: 'error' });
      }
    }
  });
};

export const useEditUser = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: User }) => {
      return EditUser(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('User Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.USER] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.InternalServerError) {
          enqueueSnackbar('Failed to update user', { variant: 'error' });
        } else if (statusCode && message && statusCode === HttpStatusCode.Forbidden) {
          enqueueSnackbar(message?.message ?? 'Failed to update user', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to update user', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update user', { variant: 'error' });
      }
    }
  });
};

export const useGetMasterOrganizationUsers = (enabled: boolean): UseQueryResult<User[]> => {
  return useQuery({
    queryKey: [QueryKeys.MASTER_ORGANIZATION_USERS],
    queryFn: async () => {
      const response = await GetMasterOrganizationUsers();
      return response;
    },
    enabled: enabled
  });
};

export const useDownloadUsers = () => {
  return useMutation({
    mutationFn: async () => {
      return DownloadUsers();
    }
  });
};
