import { AxiosResponse } from 'axios';
import { PaginatedResponse } from 'types/common';
import { Event, EventParams, EventRecurrence } from 'types/events';
import axiosServices from 'utils/axios';
import API from './constants';

export const GetEvents = async (payload: EventParams): Promise<AxiosResponse<PaginatedResponse<Event>>> => {
  const { data } = await axiosServices(API.GET_EVENTS.path, {
    method: API.GET_EVENTS.method,
    params: payload
  });
  return data;
};

export const CreateEvents = async (payload: EventRecurrence): Promise<AxiosResponse<Event>> => {
  const response = await axiosServices(API.CREATE_EVENTS.path, {
    method: API.CREATE_EVENTS.method,
    data: payload
  });

  return response;
};

export const EditEvents = async (id: string, payload: EventRecurrence): Promise<AxiosResponse<Event>> => {
  const response = await axiosServices(API.EDIT_EVENTS.path(id), {
    method: API.EDIT_EVENTS.method,
    data: payload
  });
  return response;
};

export const DeleteEvents = async (id: string): Promise<AxiosResponse<Event>> => {
  const response = await axiosServices(API.DELETE_EVENTS.path(id), {
    method: API.DELETE_EVENTS.method
  });
  return response;
};
