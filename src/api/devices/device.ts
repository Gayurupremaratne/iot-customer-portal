import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { Attributes, Device, DeviceMappings, DeviceType, QueryParams } from 'types/device';

export const GetDevices = async (params: QueryParams): Promise<AxiosResponse<Device[]>> => {
  const { data } = await axiosServices(API.GET_DEVICES.path, {
    method: API.GET_DEVICES.method,
    params: params
  });
  return data;
};

export const GetDevice = async (id: string): Promise<AxiosResponse<Device>> => {
  const { data } = await axiosServices(API.GET_DEVICE.path(id), {
    method: API.GET_DEVICE.method
  });
  return data;
};

export const GetDeviceTypes = async (): Promise<AxiosResponse<DeviceType[]>> => {
  const { data } = await axiosServices(API.GET_DEVICE_TYPES.path, {
    method: API.GET_DEVICE_TYPES.method
  });
  return data;
};

export const GetDeviceMappings = async (deviceEUI: string): Promise<AxiosResponse<DeviceMappings[]>> => {
  const { data } = await axiosServices(API.GET_DEVICE_MAPPINGS.path, {
    method: API.GET_DEVICE_MAPPINGS.method,
    params: { targetDeviceEui: deviceEUI }
  });
  return data;
};

export const GetDeviceAttributes = async (): Promise<AxiosResponse<Attributes[]>> => {
  const { data } = await axiosServices(API.GET_DEVICE_ATTRIBUTES.path, {
    method: API.GET_DEVICE_ATTRIBUTES.method
  });
  return data;
};

export const CreateDevice = async (payload: Device): Promise<AxiosResponse<Device>> => {
  const response = await axiosServices(API.CREATE_DEVICES.path, {
    method: API.CREATE_DEVICES.method,
    data: payload
  });

  return response;
};

export const CreateDeviceMapping = async (payload: DeviceMappings): Promise<AxiosResponse<DeviceMappings>> => {
  const response = await axiosServices(API.CREATE_DEVICE_MAPPING.path, {
    method: API.CREATE_DEVICE_MAPPING.method,
    data: payload
  });

  return response;
};

export const EditDevice = async (id: string, payload: Device, hostname: string): Promise<AxiosResponse<Device>> => {
  const response = await axiosServices(API.EDIT_DEVICES.path(id, hostname), {
    method: API.EDIT_DEVICES.method,
    data: payload
  });
  return response;
};

export const DeleteDevice = async (id: string, hostname: string, monitoringEnvironment: string): Promise<AxiosResponse<Device>> => {
  const response = await axiosServices(API.DELETE_DEVICES.path(id, hostname, monitoringEnvironment), {
    method: API.DELETE_DEVICES.method
  });
  return response;
};
