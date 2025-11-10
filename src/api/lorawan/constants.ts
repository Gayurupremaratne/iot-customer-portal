import { ServicePathPrefix } from 'types/config';

const API = {
  GET_DEVICE_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/tstats/${id}`,
    method: 'GET'
  },

  SEND_RELAY_ASSIST: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/relay-assist`,
    method: 'POST'
  },

  GET_SENSOR_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/sensors/${id}`,
    method: 'GET'
  },
  SEND_DOWNLINK: {
    path: (deviceEui: string, applicationId: string, mode: string) =>
      `${ServicePathPrefix.LORAWAN_SERVICE}/downlink/devices/${deviceEui}/sites/${applicationId}/modes/${mode}`,
    method: 'POST'
  },
  SET_CENTRALIZED: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/control-centralized`,
    method: 'POST'
  },
  CHANGE_MODE: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/change-mode`,
    method: 'POST'
  },
  UPSERT_OCC_DATA: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/occ-data`,
    method: 'PUT'
  },
  BULK_UPSERT_OCC_DATA: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/bulk/occ-data`,
    method: 'PUT'
  },
  MANUAL_OVERRIDE: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/manual-override`,
    method: 'POST'
  },
  GET_OCC_DATA_BY_EUI: {
    path: (eui: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/occ-data/tstats/${eui}`,
    method: 'GET'
  },
  GET_DEVICE_PROFILES: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/chirpstack/device-profiles`,
    method: 'GET'
  },
  GET_SENSORS_HISTORY: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/sensors/history`,
    method: 'POST'
  },
  GET_CONCAT_SENSORS_HISTORY: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/reports/unit-activity`,
    method: 'POST'
  },
  SET_REPORTING_INTERVALS: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/settings/bulk/reporting-intervals`,
    method: 'POST'
  },
  GET_LATEST_UPLINKS: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/records/:hostname/:devEUI`,
    method: 'GET'
  },
  CREATE_GATEWAY: {
    path: `${ServicePathPrefix.LORAWAN_SERVICE}/chirpstack/gateways`,
    method: 'POST'
  },
  GET_GATEWAY_BY_ID: {
    path: (gatewayId: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/chirpstack/gateways/${gatewayId}`,
    method: 'GET'
  },
  DELETE_GATEWAY_BY_ID: {
    path: (gatewayId: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/chirpstack/gateways/${gatewayId}`,
    method: 'DELETE'
  },
  GET_GATEWAYS: {
    path: (query?: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/chirpstack/gateways${query ? '?' + query : ''}`,
    method: 'GET'
  }
};

export default API;
