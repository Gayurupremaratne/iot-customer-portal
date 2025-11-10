import { ServicePathPrefix } from 'types/config';

const API = {
  GET_BATTERY_DEVICES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/battery-monitor`,
    method: 'GET'
  },
  GET_BATTERY_DEVICES_ANALYTICS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/battery-monitor/analytics`,
    method: 'GET'
  }
};

export default API;
