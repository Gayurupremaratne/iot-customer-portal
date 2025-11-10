import { AxiosResponse } from 'axios';
import { GetActivityLogParams, UserActivityLogPayload } from 'types/unit-activity-report';
import axiosServices from 'utils/axios';
import API from './constants';

export const CreateUserActivity = async (payload: UserActivityLogPayload): Promise<AxiosResponse<any>> => {
  const response = await axiosServices(API.CREATE_ACTIVITY_LOG.path, {
    method: API.CREATE_ACTIVITY_LOG.method,
    data: payload
  });

  return response;
};

export const GetFilteredActivityLogs = async (params: GetActivityLogParams): Promise<AxiosResponse<any[]>> => {
  const { data } = await axiosServices(API.GET_ALL_ACTIVITY_LOGS.path, {
    method: API.GET_ALL_ACTIVITY_LOGS.method,
    params: params
  });
  return data;
};

export const GetUserListByHostName = async (hostName: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_USER_LIST_BY_HOSTNAME.path(hostName), {
    method: API.GET_USER_LIST_BY_HOSTNAME.method
  });
  return data;
};

export const GetUnitListByHostName = async (hostName: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_UNIT_LIST_BY_HOSTNAME.path(hostName), {
    method: API.GET_UNIT_LIST_BY_HOSTNAME.method
  });
  return data;
};
