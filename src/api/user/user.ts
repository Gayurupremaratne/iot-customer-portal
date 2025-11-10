import { AxiosResponse } from 'axios';
import { PaginatedResponse } from 'types/common';
import { User, UserUseParams } from 'types/user';
import axiosServices from 'utils/axios';
import API from './constants';

export const GetUser = async (payload: UserUseParams): Promise<AxiosResponse<PaginatedResponse<User>>> => {
  delete payload.enabled;
  const { data } = await axiosServices(API.GET_USERS.path, {
    method: API.GET_USERS.method,
    params: payload
  });
  return data;
};

export const GetUserById = async (id: string): Promise<AxiosResponse<User>> => {
  const response = await axiosServices(API.GET_USER.path(id), {
    method: API.GET_USER.method
  });
  return response;
};

export const CreateUser = async (payload: User): Promise<AxiosResponse<User>> => {
  const response = await axiosServices(API.CREATE_USER.path, {
    method: API.CREATE_USER.method,
    data: payload
  });

  return response;
};

export const EditUser = async (id: string, payload: User): Promise<AxiosResponse<User>> => {
  const response = await axiosServices(API.EDIT_USER.path(id), {
    method: API.EDIT_USER.method,
    data: payload
  });
  return response;
};

export const DeleteUser = async (id: string, payload: any): Promise<AxiosResponse<User>> => {
  const response = await axiosServices(API.DELETE_USER.path(id), {
    method: API.DELETE_USER.method,
    data: payload
  });
  return response;
};

export const GetMasterOrganizationUsers = async (): Promise<AxiosResponse<User[]>> => {
  const { data } = await axiosServices(API.GET_MASTER_ORGANIZATION_USERS.path, {
    method: API.GET_MASTER_ORGANIZATION_USERS.method
  });
  return data.data;
};

export const DownloadUsers = async (): Promise<AxiosResponse<Blob>> => {
  const response = await axiosServices(API.DOWNLOAD_USERS.path, {
    method: API.DOWNLOAD_USERS.method,
    responseType: 'blob'
  });
  return response;
};
