import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import {
  MultipleSmartSocketDownlinksParams,
  SmartSocket,
  SmartSocketAPIResponse,
  SmartSocketDownlinkParams,
  SmartSocketEnergy,
  SmartSocketEnergyParams,
  SmartSocketParams,
  SmartSocketType
} from 'types/smart-socket';
import API from './constants';

export const GetSmartSockets = async (params: SmartSocketParams): Promise<AxiosResponse<SmartSocket[]>> => {
  const { data } = await axiosServices(API.GET_SMART_SOCKETS.path(params.hostName), {
    method: API.GET_SMART_SOCKETS.method,
    params: { typeId: params.typeId, tag: params.tag }
  });
  return data.data;
};

export const GetSmartSocketEnergy = async (params: SmartSocketEnergyParams): Promise<AxiosResponse<SmartSocketEnergy>> => {
  const { data } = await axiosServices(API.GET_SMART_SOCKET_ENERGY.path(params.hostname), {
    method: API.GET_SMART_SOCKET_ENERGY.method
  });
  return data.data;
};

export const SendSingleDownlink = async (
  smartSocketDownlinkParams: SmartSocketDownlinkParams
): Promise<AxiosResponse<SmartSocketAPIResponse>> => {
  const { data } = await axiosServices(API.SEND_SINGLE_DOWNLINK.path(smartSocketDownlinkParams.devEUI.toLowerCase()), {
    method: API.SEND_SINGLE_DOWNLINK.method,
    data: {
      applicationId: smartSocketDownlinkParams.applicationId,
      command: smartSocketDownlinkParams.command,
      ...(smartSocketDownlinkParams.delay !== undefined && { delaySeconds: smartSocketDownlinkParams.delay })
    }
  });
  return data;
};

export const SendMultipleDownlinks = async (params: MultipleSmartSocketDownlinksParams): Promise<AxiosResponse<SmartSocketAPIResponse>> => {
  const { data } = await axiosServices(API.SEND_MULTIPLE_DOWNLINKS.path(params.applicationId, params.command), {
    method: API.SEND_MULTIPLE_DOWNLINKS.method
  });
  return data;
};

export const GetSmartSocketTypes = async (): Promise<AxiosResponse<SmartSocketType[]>> => {
  const { data } = await axiosServices(API.GET_SMART_SOCKET_TYPES.path, {
    method: API.GET_SMART_SOCKET_TYPES.method
  });
  return data.data;
};

export const DeleteSmartSocket = async (deviceEUI: string): Promise<AxiosResponse<SmartSocketAPIResponse>> => {
  const { data } = await axiosServices(API.DELETE_SMART_SOCKET.path(deviceEUI), {
    method: API.DELETE_SMART_SOCKET.method
  });
  return data;
};
