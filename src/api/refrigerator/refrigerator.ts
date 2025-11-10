import { RefrigeratorConfigFormValues, UpdateRefrigeratorConfigPayload } from 'types/refrigerator-config';
import axiosServices from 'utils/axios';
import API from './constants';

export const GetConfigurationByHostName = async (hostName: string) => {
  const response = await axiosServices.get(API.GET_REFRIGERATOR_CONFIGURATION_BY_HOSTNAME.path(hostName));
  return response.data;
};

export const AddConfiguration = async (payload: RefrigeratorConfigFormValues) => {
  const response = await axiosServices.post(API.ADD_REFRIGERATOR_CONFIGURATION.path, payload);
  return response.data;
};

export const UpdateConfiguration = async (hostName: string, payload: UpdateRefrigeratorConfigPayload) => {
  const response = await axiosServices.put(API.UPDATE_REFRIGERATOR_CONFIGURATION.path(hostName), payload);
  return response.data;
};

export const GetChartDataByEUI = async (eui: string, startDate: string, endDate: string) => {
  const response = await axiosServices.get(API.GET_CHART_DATA_BY_EUI.path(eui, startDate, endDate));
  return response.data;
};

export const ExportCSVChartDataByEUI = async (eui: string, startDate: string, endDate: string, timeZone: string) => {
  const res = await axiosServices.get(API.EXPORT_CHART_DATA_BY_EUI.path(eui, startDate, endDate, timeZone), {
    responseType: 'blob'
  });
  return res;
};
