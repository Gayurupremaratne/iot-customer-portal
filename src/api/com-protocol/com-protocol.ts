import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { ComProtocol } from 'types/protocols';

export const GetProtocols = async (): Promise<AxiosResponse<ComProtocol[]>> => {
  const { data } = await axiosServices(API.GET_PROTOCOLS.path, {
    method: API.GET_PROTOCOLS.method
  });
  return data;
};
