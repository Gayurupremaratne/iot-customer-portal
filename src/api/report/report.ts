import { AxiosResponse, PaginatedResponse, UseParams } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import { Holiday } from 'types/holiday';
import { UserActivity } from 'types/user-activity';
import { UnitActivity } from 'types/unit-activity';

export const GetHolidayReportData = async (payload: UseParams, hostName: string): Promise<PaginatedResponse<AxiosResponse<Holiday>>> => {
  const { data } = await axiosServices(API.GET_HOLIDAY_REPORT.path(hostName), {
    method: API.GET_HOLIDAY_REPORT.method,
    params: payload
  });
  return data.data;
};

export const GetUsers = async (hostName: string): Promise<AxiosResponse<{ success: boolean; data: string[] }>> => {
  const response = await axiosServices(API.GET_USERS.path(hostName), {
    method: API.GET_USERS.method
  });
  return response;
};

export const GetUnits = async (hostName: string): Promise<AxiosResponse<{ success: boolean; data: string[] }>> => {
  const response = await axiosServices(API.GET_UNITS.path(hostName), {
    method: API.GET_UNITS.method
  });
  return response;
};

export const GetUserActivityReportData = async (
  payload: any,
  hostName: string
): Promise<PaginatedResponse<AxiosResponse<UserActivity>>> => {
  const { data } = await axiosServices(
    API.GET_USER_ACTIVITY_REPORT.path(hostName, payload?.startDate, payload?.endDate, payload?.username, payload?.unitId),
    {
      method: API.GET_USER_ACTIVITY_REPORT.method
    }
  );
  return data.data;
};

export const GetUnitActivityReportData = async (payload: any, hostName: string): Promise<AxiosResponse<UnitActivity[]>> => {
  const { data } = await axiosServices(API.GET_UNIT_ACTIVITY_REPORT.path(hostName), {
    method: API.GET_UNIT_ACTIVITY_REPORT.method,
    params: payload
  });
  return data.data;
};

export const GetUnitsForUnitActivity = async (hostName: string): Promise<AxiosResponse<{ success: boolean; data: string[] }>> => {
  const { data } = await axiosServices(API.GET_UNIT_IDS_FOR_UNIT_ACTIVITY_REPORT.path(hostName), {
    method: API.GET_UNIT_IDS_FOR_UNIT_ACTIVITY_REPORT.method
  });
  return data;
};

export const DownloadUserActivity = async (payload: any, hostName: string): Promise<Blob> => {
  const response = await axiosServices({
    url: API.DOWNLOAD_USER_ACTIVITY_REPORT.path(hostName),
    method: API.DOWNLOAD_USER_ACTIVITY_REPORT.method,
    params: payload,
    responseType: 'blob'
  });
  return response.data;
};

export const DownloadUnitActivity = async (payload: any, hostName: string): Promise<Blob> => {
  const response = await axiosServices({
    url: API.DOWNLOAD_UNIT_ACTIVITY_REPORT.path(hostName),
    method: API.DOWNLOAD_UNIT_ACTIVITY_REPORT.method,
    params: payload,
    responseType: 'blob'
  });
  return response.data;
};

export const DownloadSiteVisitLogReport = async (payload: any): Promise<Blob> => {
  const response = await axiosServices({
    url: API.DOWNLOAD_SITE_VISIT_LOG_REPORT.path,
    method: API.DOWNLOAD_SITE_VISIT_LOG_REPORT.method,
    params: payload,
    responseType: 'blob'
  });
  return response.data;
};

export const DownloadSiteSummmaryExport = async (payload: UseParams): Promise<Blob> => {
  const response = await axiosServices({
    url: API.DOWNLOAD_SITE_SUMMARY_EXPORT.path,
    method: API.DOWNLOAD_SITE_SUMMARY_EXPORT.method,
    params: payload,
    responseType: 'blob'
  });
  return response.data;
};
