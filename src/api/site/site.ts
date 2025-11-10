import { AxiosResponse, PaginatedResponse, UseParams } from 'types/common';
import { Site, SiteFilterParams } from 'types/site';
import axiosServices from 'utils/axios';
import API from './constants';

export const GetSiteSummary = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Site>>> => {
  const { data } = await axiosServices(API.GET_SITES.path, {
    method: API.GET_SITES.method,
    params: payload
  });
  return data;
};

export const GetSiteByHostName = async (hostName: string): Promise<AxiosResponse<Site>> => {
  const { data } = await axiosServices(API.GET_SITE.path(hostName), {
    method: API.GET_SITE.method
  });
  return data.data;
};

export const GetReadings = async (): Promise<AxiosResponse<any>> => {
  return axiosServices(API.REFRESH.path, {
    method: API.REFRESH.method
  });
};

export const CreateSite = async (payload: Site): Promise<AxiosResponse<Site>> => {
  const response = await axiosServices(API.CREATE_SITE.path, {
    method: API.CREATE_SITE.method,
    data: payload
  });

  return response;
};

export const EditSite = async (id: string, payload: Site): Promise<AxiosResponse<Site>> => {
  const response = await axiosServices(API.EDIT_SITE.path(id), {
    method: API.EDIT_SITE.method,
    data: payload
  });
  return response;
};

export const DeleteSite = async (id: string): Promise<AxiosResponse<Site>> => {
  const response = await axiosServices(API.DELETE_SITE.path(id), {
    method: API.DELETE_SITE.method
  });
  return response;
};

export const GetSiteForFilter = async (
  paylaod: SiteFilterParams
): Promise<AxiosResponse<{ id: string; nickName: string; hostName: string }>> => {
  const { data } = await axiosServices(API.GET_SITES_FOR_FILTER.path, {
    method: API.GET_SITE.method,
    params: paylaod
  });
  return data.data;
};
