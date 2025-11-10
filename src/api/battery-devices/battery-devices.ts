import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { BatteryDeviceAnalytics, BatteryDevice, QueryParams } from 'types/device';

export const GetBatteryDevices = async (params: QueryParams): Promise<AxiosResponse<BatteryDevice[]>> => {
  const { data } = await axiosServices(API.GET_BATTERY_DEVICES.path, {
    method: API.GET_BATTERY_DEVICES.method,
    params: params
  });
  return data.data;
};

export const GetBatteryDevicesAnalytics = async (): Promise<AxiosResponse<BatteryDeviceAnalytics>> => {
  const { data } = await axiosServices(API.GET_BATTERY_DEVICES_ANALYTICS.path, {
    method: API.GET_BATTERY_DEVICES_ANALYTICS.method
  });
  return data.data;
};
