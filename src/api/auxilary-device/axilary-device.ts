import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { AuxilaryDeviceParams, CreateAuxilaryDevice, GeneratorInfo, GetAuxilaryDeviceParams } from 'types/generator';

export const createAuxilaryDevice = async (payload: CreateAuxilaryDevice): Promise<AxiosResponse<CreateAuxilaryDevice>> => {
  const response = await axiosServices(API.CREATE_AUXILARY_DEVICE.path, {
    method: API.CREATE_AUXILARY_DEVICE.method,
    data: payload
  });
  return response;
};

export const EditAuxilaryDevice = async (
  deviceEUI: string,
  payload: CreateAuxilaryDevice
): Promise<AxiosResponse<CreateAuxilaryDevice>> => {
  const response = await axiosServices(API.EDIT_AUXILARY_DEVICE.path(deviceEUI), {
    method: API.EDIT_AUXILARY_DEVICE.method,
    data: payload
  });
  return response;
};

export const DeleteAuxilaryDevice = async (devEUI: string): Promise<AxiosResponse<CreateAuxilaryDevice>> => {
  const response = await axiosServices(API.DELETE_AUXILARY_DEVICE.path(devEUI), {
    method: API.DELETE_AUXILARY_DEVICE.method
  });
  return response;
};

export const GetAuxilaryDeviceInfo = async (payload: AuxilaryDeviceParams): Promise<AxiosResponse<CreateAuxilaryDevice>> => {
  const data = await axiosServices(API.GET_AUXILARY_DEVICE_INFO.path(payload.devEui), {
    method: API.GET_AUXILARY_DEVICE_INFO.method
  });
  return data.data;
};

export const GetAuxilaryDeviceByApplicationId = async (payload: GetAuxilaryDeviceParams): Promise<AxiosResponse<GeneratorInfo>> => {
  const data = await axiosServices(API.GET_AUXILARY_DEVICE_BY_APPLICATION_ID.path(payload.applicationId, payload.tag), {
    method: API.GET_AUXILARY_DEVICE_BY_APPLICATION_ID.method
  });
  return data.data;
};
