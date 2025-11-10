import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constant';
import { AccessLog, AccessLogParams, SiteAccessLogs, SiteLogParams } from 'types/access-log';

export const GetAccessLogs = async (payload: AccessLogParams): Promise<AxiosResponse<AccessLog[]>> => {
  const { data } = await axiosServices(API.SITE_VISIT_LOG_REPORT.path, {
    method: API.SITE_VISIT_LOG_REPORT.method,
    params: payload
  });
  return data;
};

export const CreateSiteVisitLogs = async (hostName: string): Promise<AxiosResponse<boolean>> => {
  const response = await axiosServices(API.CREATE_SITE_VISIT_LOG.path, {
    method: API.CREATE_SITE_VISIT_LOG.method,
    data: { hostName }
  });

  return response;
};

export const GetSiteVisitLogs = async (payload: SiteLogParams): Promise<AxiosResponse<SiteAccessLogs[]>> => {
  const { data } = await axiosServices(API.GET_SITE_LOGS.path, {
    method: API.GET_SITE_LOGS.method,
    params: payload
  });
  return data;
};
