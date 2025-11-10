import { ServicePathPrefix } from 'types/config';

const API = {
  GET_IMS_ANALYTICS: {
    path: `${ServicePathPrefix.IMS_ANALYTICS}/summary`,
    method: 'GET'
  },
  GET_IMS_TIMELINE: {
    path: `${ServicePathPrefix.IMS_ANALYTICS}/timeline`,
    method: 'GET'
  },
  GET_IMS_RESOLUTION: {
    path: `${ServicePathPrefix.IMS_ANALYTICS}/resolution-stages`,
    method: 'GET'
  },
  GET_ACTIVE_INCIDENTS: {
    path: `${ServicePathPrefix.IMS_ANALYTICS}/reports/incidents`,
    method: 'GET'
  }
};

export default API;
