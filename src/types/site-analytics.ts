export interface SiteAnalyticsResponse {
  offline: number;
  online: number;
  inactive: number;
  pending: number;
  all: number;
  link: number;
}

export interface WorkOrderChartDataPoint {
  xAxis: string;
  start: string;
  OPEN: number;
  UNDER_REVIEW: number;
  IN_PROGRESS: number;
  CLOSED: number;
}

export interface WorkOrderChartDataMeta {
  OPEN: number;
  UNDER_REVIEW: number;
  IN_PROGRESS: number;
  CLOSED: number;
}

export interface WorkOrderChartDataResponse {
  granularity: string;
  startDate: string;
  endDate: string;
  meta: WorkOrderChartDataMeta;
  data: WorkOrderChartDataPoint[];
}

export interface WorkOrderChartDatReqParams {
  granularity: string;
  startDate?: string;
  endDate?: string;
  organization?: string;
  site?: string;
}
export interface SiteAnalyticsUnitCountsResponse {
  offlineUnits: number;
  greater5Units: number;
  greater2Units: number;
  humidityGreater65Units: number;
}
export interface SiteAnalyticsIMSAnalyticsResponse {
  organizationId: string;
  startDate: string;
  endDate: string;
  activeIncidentCount: number;
  priorityCounts: {
    P1: number;
    P2: number;
    P3: number;
  };
}

export interface SiteOverviewUseParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  sortBy?: string | null;
  filterBy?: number;
  siteStatus?: number;
}
