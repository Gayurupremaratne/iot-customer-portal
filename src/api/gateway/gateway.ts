import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { QueryParams } from 'types/device';
import { Gateway } from 'types/gateway';

export const GetGateways = async (params: QueryParams): Promise<AxiosResponse<Gateway[]>> => {
  const { data } = await axiosServices(API.GET_GATEWAYS.path, {
    method: API.GET_GATEWAYS.method,
    params: params
  });
  return data;
};
