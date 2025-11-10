import axiosServices from 'utils/axios';
import API from './constants';
import { AxiosResponse, PaginatedResponse } from 'types/common';
import { ActiveServiceRequest, ActiveSRsQueryDTO, CMMSQueryDTO } from 'types/cmms-analytics';

export const GetCMMSAnalytics = async (queries: CMMSQueryDTO) => {
  const response = await axiosServices.get(API.GET_CMMS_ANALYTICS.path, {
    params: queries
  });
  return response;
};

export const GetCMMSTimeline = async (queries: CMMSQueryDTO) => {
  const response = await axiosServices.get(API.GET_CMMS_TIMELINE.path, {
    params: queries
  });
  return response;
};

export const GetCMMSResolutions = async (queries: CMMSQueryDTO) => {
  const response = await axiosServices.get(API.GET_CMMS_RESOLUTION.path, {
    params: queries
  });
  return response;
};

export const GetActiveSRs = async (payload: ActiveSRsQueryDTO): Promise<PaginatedResponse<AxiosResponse<ActiveServiceRequest>>> => {
  const { data } = await axiosServices(API.GET_ACTIVE_SRS.path, {
    method: API.GET_ACTIVE_SRS.method,
    params: payload
  });
  return data;
};
