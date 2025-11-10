import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { PaginatedResponse, UseParams } from 'types/common';
import { Holiday, HolidayTemplate, Reoccurence } from 'types/holidayTemplate';
import { Site } from 'types/site';

export const GetHolidayTemplates = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<HolidayTemplate>>> => {
  const { data } = await axiosServices(API.GET_HOLIDAY_TEMPLATES.path, {
    method: API.GET_HOLIDAY_TEMPLATES.method,
    params: payload
  });
  return data;
};

export const CreateHolidayTemplate = async (payload: HolidayTemplate): Promise<AxiosResponse<HolidayTemplate>> => {
  const response = await axiosServices(API.CREATE_HOLIDAY_TEMPLATE.path, {
    method: API.CREATE_HOLIDAY_TEMPLATE.method,
    data: payload
  });

  return response.data;
};

export const EditHolidayTemplate = async (id: string, payload: HolidayTemplate): Promise<AxiosResponse<HolidayTemplate>> => {
  const response = await axiosServices(API.EDIT_HOLIDAY_TEMPLATE.path(id), {
    method: API.EDIT_HOLIDAY_TEMPLATE.method,
    data: payload
  });
  return response;
};

export const GetHolidays = async (id: string, payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Holiday>>> => {
  const { data } = await axiosServices(API.GET_HOLIDAYS.path(id), {
    method: API.GET_HOLIDAYS.method,
    params: payload
  });
  return data;
};

export const CreateHoliday = async (payload: Reoccurence): Promise<AxiosResponse<Reoccurence>> => {
  const response = await axiosServices(API.CREATE_HOLIDAY.path, {
    method: API.CREATE_HOLIDAY.method,
    data: payload
  });

  return response;
};

export const EditHoliday = async (id: string, payload: Reoccurence): Promise<AxiosResponse<Reoccurence>> => {
  const response = await axiosServices(API.EDIT_HOLIDAY.path(id), {
    method: API.EDIT_HOLIDAY.method,
    data: payload
  });
  return response;
};

export const DeleteHolidayTemplate = async (id: string): Promise<AxiosResponse<HolidayTemplate>> => {
  const response = await axiosServices(API.DELETE_HOLIDAY_TEMPLATE.path(id), {
    method: API.DELETE_HOLIDAY_TEMPLATE.method
  });
  return response;
};

export const DeleteHoliday = async (id: string): Promise<AxiosResponse<Holiday>> => {
  const response = await axiosServices(API.DELETE_HOLIDAY.path(id), {
    method: API.DELETE_HOLIDAY.method
  });
  return response;
};

export const GetHolidayTemplateById = async (id: string): Promise<AxiosResponse<HolidayTemplate>> => {
  const { data } = await axiosServices(API.GET_HOLIDAY_TEMPLATE_BY_ID.path(id), {
    method: API.GET_HOLIDAY_TEMPLATE_BY_ID.method
  });
  return data;
};

export const GetUnAssociatedSites = async (id: string): Promise<AxiosResponse<Site>> => {
  const { data } = await axiosServices(API.GET_UNASSOCIATED_SITES.path(id), {
    method: API.GET_HOLIDAY_TEMPLATE_BY_ID.method
  });

  return data;
};
