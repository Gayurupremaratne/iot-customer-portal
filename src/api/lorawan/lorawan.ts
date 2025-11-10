import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { DeviceSettings, DownLinkParams } from 'types/device-control';

export const GetDeviceSettings = async (id: string): Promise<AxiosResponse<DeviceSettings>> => {
  const { data } = await axiosServices(API.GET_DEVICE_BY_ID.path(id), {
    method: API.GET_DEVICE_BY_ID.method
  });
  return data;
};

export const GetSensorById = async (id: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_SENSOR_BY_ID.path(id), {
    method: API.GET_SENSOR_BY_ID.method
  });
  return data;
};

export const SendDownLink = async (params: DownLinkParams, payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.SEND_DOWNLINK.path(params.devicEUi, params.applicationId, params.mode), {
    method: API.SEND_DOWNLINK.method,
    data: payload
  });
  return data;
};

export const SetControlled = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.SET_CENTRALIZED.path, {
    method: API.SET_CENTRALIZED.method,
    data: payload
  });
  return data;
};

export const ChangeMode = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.CHANGE_MODE.path, {
    method: API.CHANGE_MODE.method,
    data: payload
  });
  return data;
};

export const UpsertOccData = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.UPSERT_OCC_DATA.path, {
    method: API.UPSERT_OCC_DATA.method,
    data: payload
  });
  return data;
};

export const GetOccDataByEui = async (eui: string): Promise<AxiosResponse<any>> => {
  const response = await axiosServices(API.GET_OCC_DATA_BY_EUI.path(eui), {
    method: API.GET_OCC_DATA_BY_EUI.method
  });
  return response.data;
};

export const GetDeviceProfiles = async (): Promise<AxiosResponse<any>> => {
  const response = await axiosServices(API.GET_DEVICE_PROFILES.path, {
    method: API.GET_OCC_DATA_BY_EUI.method
  });
  return response.data.data;
};

export const GetSensorsHistory = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_SENSORS_HISTORY.path, {
    method: API.GET_SENSORS_HISTORY.method,
    data: payload
  });
  return data;
};

export const GetConcatSensorsHistory = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_CONCAT_SENSORS_HISTORY.path, {
    method: API.GET_CONCAT_SENSORS_HISTORY.method,
    data: payload
  });
  return data;
};

export const SetReportingIntervals = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.SET_REPORTING_INTERVALS.path, {
    method: API.SET_REPORTING_INTERVALS.method,
    data: payload
  });
  return data;
};

export const BulkUpsertOccData = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.BULK_UPSERT_OCC_DATA.path, {
    method: API.BULK_UPSERT_OCC_DATA.method,
    data: payload
  });
  return data;
};

export const ManualOverride = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.MANUAL_OVERRIDE.path, {
    method: API.MANUAL_OVERRIDE.method,
    data: payload
  });
  return data;
};

export const GetLatestUplinks = async (hostname: string, eui: string, count: number = 10): Promise<AxiosResponse<any>> => {
  const url = `${API.GET_LATEST_UPLINKS.path.replace(':hostname', hostname).replace(':devEUI', eui)}?count=${count}`;
  const { data } = await axiosServices(url, {
    method: API.GET_LATEST_UPLINKS.method
  });

  return data;
};

export const SendRelayAssist = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.SEND_RELAY_ASSIST.path, {
    method: API.SEND_RELAY_ASSIST.method,
    data: payload
  });
  return data;
};

export const CreateGateway = async (payload: object): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.CREATE_GATEWAY.path, {
    method: API.CREATE_GATEWAY.method,
    data: payload
  });
  return data;
};

export const GetGatewayById = async (gatewayId: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_GATEWAY_BY_ID.path(gatewayId), {
    method: API.GET_GATEWAY_BY_ID.method
  });
  return data;
};

export const DeleteGatewayById = async (gatewayId: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.DELETE_GATEWAY_BY_ID.path(gatewayId), {
    method: API.DELETE_GATEWAY_BY_ID.method
  });
  return data;
};

export const GetGateways = async (query?: string): Promise<AxiosResponse<any>> => {
  const { data } = await axiosServices(API.GET_GATEWAYS.path(query), {
    method: API.GET_GATEWAYS.method
  });
  return data;
};
