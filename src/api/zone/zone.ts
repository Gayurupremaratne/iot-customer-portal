import { AxiosResponse } from 'axios';
import { PaginatedResponse, UseParams } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import { Zone } from 'types/zone';

export const GetZones = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Zone>>> => {
  const { data } = await axiosServices(API.GET_ZONES.path, {
    method: API.GET_ZONES.method,
    params: payload
  });
  return data;
};

export const CreateZone = async (payload: Zone): Promise<AxiosResponse<Zone>> => {
  const response = await axiosServices(API.CREATE_ZONES.path, {
    method: API.CREATE_ZONES.method,
    data: payload
  });

  return response;
};

export const EditZone = async (id: string, payload: Zone): Promise<AxiosResponse<Zone>> => {
  const response = await axiosServices(API.EDIT_ZONES.path(id), {
    method: API.EDIT_ZONES.method,
    data: payload
  });
  return response;
};

export const DeleteZone = async (id: string): Promise<AxiosResponse<Zone>> => {
  const response = await axiosServices(API.DELETE_ZONES.path(id), {
    method: API.DELETE_ZONES.method
  });
  return response;
};
