import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { UpdateUnitSettingPayload } from 'types/temperature';

export const UpdateUnitSetting = async (
  hostName: string,
  payload: UpdateUnitSettingPayload
): Promise<AxiosResponse<UpdateUnitSettingPayload>> => {
  const response = await axiosServices(API.PATCH.path, {
    method: API.PATCH.method,
    params: { hostName: hostName },
    data: payload
  });

  return response;
};
