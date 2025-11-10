import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import { AlertType } from 'types/alert';
import API from './constant';

export const GetAlertType = async (): Promise<AxiosResponse<AlertType[]>> => {
  const { data } = await axiosServices(API.GET_ALERT_TYPE.path, {
    method: API.GET_ALERT_TYPE.method
  });
  return data;
};
