import axiosServices from 'utils/axios';
import API from './constants';
import { SiteOverviewUseParams, WorkOrderChartDatReqParams } from 'types/site-analytics';
import { AxiosResponse } from 'axios';
import { PaginatedResponse } from 'types/common';
import { Site } from 'types/site';
import { ActiveIncident, ActiveIncidentsQueryDTO, IMSAnalyticsQueryDTO } from 'types/ims-analytics';

export const GetSiteAnalytics = async () => {
  const response = await axiosServices.get(API.GET_SITE_ANALYTICS.path);
  return response;
};

export const GetWorkOrderChartData = async (params: WorkOrderChartDatReqParams) => {
  const response = await axiosServices.get(API.GET_WORK_ORDER_CHART_DATA.path(params.granularity), {
    params: params
  });
  return response;
};

export const GetSiteAnalyticsUnitCounts = async () => {
  const response = await axiosServices.get(API.GET_SITE_ANALYTICS_UNIT_COUNTS.path);
  return response;
};

export const GetSiteOverviewData = async (payload: SiteOverviewUseParams): Promise<AxiosResponse<PaginatedResponse<Site>>> => {
  const { data } = await axiosServices(API.GET_SITE_OVERVIEW_DATA.path, {
    method: API.GET_SITE_OVERVIEW_DATA.method,
    params: payload
  });
  return data;
};

export const GetSiteWOrkorderCount = async (queries: IMSAnalyticsQueryDTO) => {
  const response = await axiosServices.get(API.GET_ACTIVE_WORK_ORDER_COUNT.path, {
    params: queries
  });
  return response;
};

export const GetActiveWorkOrders = async (payload: ActiveIncidentsQueryDTO): Promise<PaginatedResponse<AxiosResponse<ActiveIncident>>> => {
  const { data } = await axiosServices(API.GET_ACTIVE_INCIDENTS.path, {
    method: API.GET_ACTIVE_INCIDENTS.method,
    params: payload
  });
  return data.data;
};
