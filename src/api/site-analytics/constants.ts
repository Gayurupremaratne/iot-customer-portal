import { ServicePathPrefix } from 'types/config';

const API = {
  GET_SITE_ANALYTICS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site/analytics`,
    method: 'GET'
  },
  GET_WORK_ORDER_CHART_DATA: {
    path: (granularity: string) => `${ServicePathPrefix.IMS_SERVICE}/incident-record-history/status-counts/${granularity}`,
    method: 'GET'
  },
  GET_SITE_ANALYTICS_UNIT_COUNTS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site/unit-counts`,
    method: 'GET'
  },
  GET_SITE_OVERVIEW_DATA: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site/analytics/sites`,
    method: 'GET'
  },
  GET_ACTIVE_WORK_ORDER_COUNT: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents/summary`,
    method: 'GET'
  },
  GET_ACTIVE_INCIDENTS: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents/active`,
    method: 'GET'
  }
};

export default API;
