import { ServicePathPrefix } from 'types/config';

const API = {
  GET_CMMS_ANALYTICS: {
    path: `${ServicePathPrefix.CMMS_ANALYTICS}/summary`,
    method: 'GET'
  },
  GET_CMMS_TIMELINE: {
    path: `${ServicePathPrefix.CMMS_ANALYTICS}/timeline`,
    method: 'GET'
  },
  GET_CMMS_RESOLUTION: {
    path: `${ServicePathPrefix.CMMS_ANALYTICS}/resolution_stages`,
    method: 'GET'
  },
  GET_ACTIVE_SRS: {
    path: `${ServicePathPrefix.CMMS_ANALYTICS}/reports/service-requests`,
    method: 'GET'
  }
};

export default API;
