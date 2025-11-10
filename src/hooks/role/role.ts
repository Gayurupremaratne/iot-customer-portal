import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { CreateRole, DeleteRole, DownloadRoles, EditRole, GetPermissions, GetRole, GetRoleById, GetRolesForOrgId } from 'api/role/role';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, ResponseType, UseParams } from 'types/common';
import { QueryKeys } from 'types/query-keys';
import { Role, RoleParams } from 'types/role';
import { Permission } from 'types/user-permissions';

export const useGetRole = (payload: UseParams): UseQueryResult<PaginatedResponse<Role>> => {
  return useQuery({
    queryKey: [QueryKeys.ROLE],
    queryFn: async () => {
      const response = await GetRole(payload);
      return response;
    }
  });
};

export const useGetRoleByOrgId = (payload: RoleParams): UseQueryResult<PaginatedResponse<Role>> => {
  return useQuery({
    queryKey: [QueryKeys.ROLE_BY_ORG_ID, payload.organizationId],
    queryFn: async () => {
      const response = await GetRolesForOrgId(payload);
      return response;
    },
    refetchOnMount: false,
    enabled: !!payload.organizationId
  });
};

export const useGetRoleById = (id: string, enabled: boolean): UseQueryResult<Role> => {
  return useQuery({
    queryKey: [QueryKeys.ROLE_BY_ID],
    queryFn: async () => {
      const response = await GetRoleById(id);
      return response.data;
    },
    staleTime: 1000,
    enabled: enabled
  });
};

export const useGetPermissions = (): UseQueryResult<PaginatedResponse<Permission>> => {
  return useQuery({
    queryKey: [QueryKeys.PERMISSIONS],
    queryFn: async () => {
      const response = await GetPermissions();
      return response;
    }
  });
};

export const useDeleteRole = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      return DeleteRole(id);
    },
    onSuccess() {
      enqueueSnackbar('Role deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ROLE] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.BadRequest) {
          enqueueSnackbar(message?.message ?? 'Failed to update role', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to delete role', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to delete role', { variant: 'error' });
      }
    }
  });
};

export const useCreateRole = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Role) => {
      return CreateRole(payload);
    },
    onSuccess() {
      enqueueSnackbar('Role Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ROLE] });
    },
    onError: (data: ResponseType) => {
      if (data?.data?.statusCode === HttpStatusCode.InternalServerError) {
        enqueueSnackbar('Failed to create role', { variant: 'error' });
      } else if (data?.data?.statusCode === HttpStatusCode.NotFound) {
        enqueueSnackbar('Please enter a different role name', { variant: 'error' });
      } else {
        enqueueSnackbar('Failed to create role', { variant: 'error' });
      }
    }
  });
};

export const useEditRole = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Role }) => {
      return EditRole(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Role Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.ROLE] });
    },
    onError: (data: ResponseType) => {
      if (data?.data?.statusCode === HttpStatusCode.InternalServerError) {
        enqueueSnackbar('Failed to update role', { variant: 'error' });
      } else {
        enqueueSnackbar('Failed to update role', { variant: 'error' });
      }
    }
  });
};

export const useDownloadRoles = () => {
  return useMutation({
    mutationFn: async () => {
      return DownloadRoles();
    }
  });
};
