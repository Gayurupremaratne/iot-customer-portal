import { ServicePathPrefix } from 'types/config';

const API = {
  SITE_VISIT_LOG_REPORT: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/site-visit-logs/access-logs`,
    method: 'GET'
  },
  DOWNLOAD_SITE_VISIT_LOG_REPORT: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/site-visit-log-report/download`,
    method: 'GET'
  },
  CREATE_SITE_VISIT_LOG: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/site-visit-logs`,
    method: 'POST'
  },
  GET_SITE_LOGS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/site-visit-logs`,
    method: 'GET'
  }
};

export default API;
