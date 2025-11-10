import { AxiosResponse } from 'axios';
import { PaginatedResponse } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import { Generator, GeneratorDownlinkParams, GeneratorInfo, GeneratorParams } from 'types/generator';

export const GetGeneratorTelemetry = async (payload: GeneratorParams): Promise<AxiosResponse<PaginatedResponse<Generator>>> => {
  const data = await axiosServices(API.GET_GENERATOR_TELEMETRY.path(payload.hostname), {
    method: API.GET_GENERATOR_TELEMETRY.method
  });
  return data;
};

export const GetGeneratorInfo = async (payload: GeneratorParams): Promise<AxiosResponse<GeneratorInfo>> => {
  const data = await axiosServices(API.GET_GENERATOR_INFO.path(payload.hostname), {
    method: API.GET_GENERATOR_INFO.method
  });
  return data.data;
};

export const SendGeneratorDownlinks = async (payload: GeneratorDownlinkParams) => {
  const data = await axiosServices(API.SEND_GENERATOR_DOWNLINK.path(payload.devEUI, payload.applicationId), {
    method: API.SEND_GENERATOR_DOWNLINK.method
  });
  return data;
};
