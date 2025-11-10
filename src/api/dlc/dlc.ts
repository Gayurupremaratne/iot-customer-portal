import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { SetOverridePayload, Unit } from 'types/unit';

export const GetUnitsByHostName = async (hostName: string): Promise<AxiosResponse<Unit>> => {
  const { data } = await axiosServices(API.GET_UNITS.path(hostName), {
    method: API.GET_UNITS.method
  });
  return data;
};

export const GetUnitsInfoByHostName = async (hostName: string): Promise<AxiosResponse<void>> => {
  const { data } = await axiosServices(API.REFRESH_UNITS.path(hostName), {
    method: API.REFRESH_UNITS.method
  });
  return data.data;
};

export const SetOverride = async (hostName: string, payload: SetOverridePayload): Promise<AxiosResponse<void>> => {
  const response = await axiosServices(API.SET_OVERRIDE.path, {
    method: API.SET_OVERRIDE.method,
    params: { hostName: hostName },
    data: payload
  });
  return response;
};
