import { AxiosResponse } from 'axios';
import { PaginatedResponse, UseParams } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import { Role, RoleParams } from 'types/role';
import { Permission } from 'types/user-permissions';

export const GetRole = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Role>>> => {
  const { data } = await axiosServices(API.GET_ROLES.path, {
    method: API.GET_ROLES.method,
    params: payload
  });
  return data;
};

export const GetRolesForOrgId = async (payload: RoleParams): Promise<AxiosResponse<PaginatedResponse<Role>>> => {
  const { data } = await axiosServices(API.GET_ROLES.path, {
    method: API.GET_ROLES.method,
    params: payload
  });
  return data;
};

export const GetPermissions = async (): Promise<AxiosResponse<PaginatedResponse<Permission>>> => {
  const { data } = await axiosServices(API.GET_PERMISSIONS.path, {
    method: API.GET_PERMISSIONS.method
  });
  return data;
};

export const GetRoleById = async (id: string): Promise<AxiosResponse<Role>> => {
  const { data } = await axiosServices(API.GET_ROLE.path(id), {
    method: API.GET_ROLE.method
  });
  return data;
};

export const CreateRole = async (payload: Role): Promise<AxiosResponse<Role>> => {
  const response = await axiosServices(API.CREATE_ROLE.path, {
    method: API.CREATE_ROLE.method,
    data: payload
  });

  return response;
};

export const EditRole = async (id: number, payload: Role): Promise<AxiosResponse<Role>> => {
  const response = await axiosServices(API.EDIT_ROLE.path(id), {
    method: API.EDIT_ROLE.method,
    data: payload
  });
  return response;
};

export const DeleteRole = async (id: number): Promise<AxiosResponse<Role>> => {
  const response = await axiosServices(API.DELETE_ROLE.path(id), {
    method: API.DELETE_ROLE.method
  });
  return response;
};

export const DownloadRoles = async (): Promise<AxiosResponse<Blob>> => {
  const response = await axiosServices(API.DOWNLOAD_ROLES.path, {
    method: API.DOWNLOAD_ROLES.method,
    responseType: 'blob'
  });
  return response;
};
