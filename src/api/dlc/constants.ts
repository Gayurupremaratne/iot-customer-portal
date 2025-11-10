import { ServicePathPrefix } from 'types/config';

const API = {
  GET_UNITS: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc/dashboard/${hostName}`,
    method: 'GET'
  },
  REFRESH_UNITS: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/site/readings/${hostName}`,
    method: 'GET'
  },
  SET_OVERRIDE: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc/override`,
    method: 'POST'
  }
};

export default API;
