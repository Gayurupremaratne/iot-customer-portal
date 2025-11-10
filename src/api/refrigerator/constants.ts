import { ServicePathPrefix } from 'types/config';

const API = {
  ADD_REFRIGERATOR_CONFIGURATION: {
    path: `${ServicePathPrefix.MONITORING_SERVICE}/refridgerator/configuration`,
    method: 'POST'
  },
  UPDATE_REFRIGERATOR_CONFIGURATION: {
    path: (hostName: string) => `${ServicePathPrefix.MONITORING_SERVICE}/refridgerator/${hostName}/configuration`,
    method: 'PUT'
  },
  GET_REFRIGERATOR_CONFIGURATION_BY_HOSTNAME: {
    path: (hostName: string) => `${ServicePathPrefix.MONITORING_SERVICE}/refridgerator/${hostName}/configuration`,
    method: 'GET'
  },
  GET_CHART_DATA_BY_EUI: {
    path: (eui: string, startDate: string, endDate: string) =>
      `${ServicePathPrefix.MONITORING_SERVICE}/refridgerator/${eui}/chart-data?startDate=${startDate}&endDate=${endDate}`,
    method: 'GET'
  },
  EXPORT_CHART_DATA_BY_EUI: {
    path: (eui: string, startDate: string, endDate: string, timeZone: string) =>
      `${ServicePathPrefix.MONITORING_SERVICE}/refridgerator/${eui}/chart-data/export?startDate=${startDate}&endDate=${endDate}&timeZone=${timeZone}`,
    method: 'GET'
  }
};

export default API;
