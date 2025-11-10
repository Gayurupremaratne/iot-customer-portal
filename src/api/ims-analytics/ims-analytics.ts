import axiosServices from 'utils/axios';
import API from './constants';
import {
  ActiveIncident,
  ActiveIncidentsQueryDTO,
  IMSAnalyticsQueryDTO,
  IMSResolutionQueryDTO,
  IMSTimelineQueryDTO
} from 'types/ims-analytics';
import { AxiosResponse, PaginatedResponse } from 'types/common';

export const GetIMSAnalytics = async (queries: IMSAnalyticsQueryDTO) => {
  const response = await axiosServices.get(API.GET_IMS_ANALYTICS.path, {
    params: queries
  });
  return response;
};

export const GetIMSTimeline = async (queries: IMSTimelineQueryDTO) => {
  const response = await axiosServices.get(API.GET_IMS_TIMELINE.path, {
    params: queries
  });
  return response;
};

export const GetIMSResolutions = async (queries: IMSResolutionQueryDTO) => {
  const response = await axiosServices.get(API.GET_IMS_RESOLUTION.path, {
    params: queries
  });
  return response;
};

export const GetActiveIncidents = async (payload: ActiveIncidentsQueryDTO): Promise<PaginatedResponse<AxiosResponse<ActiveIncident>>> => {
  const { data } = await axiosServices(API.GET_ACTIVE_INCIDENTS.path, {
    method: API.GET_ACTIVE_INCIDENTS.method,
    params: payload
  });
  return data;
};
