import { ServicePathPrefix } from 'types/config';

const API = {
  GET_GENERATOR_TELEMETRY: {
    path: (hostname: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/generator/${hostname}`,
    method: 'GET'
  },
  GET_GENERATOR_INFO: {
    path: (hostname: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/generator-info/${hostname}`,
    method: 'GET'
  },
  SEND_GENERATOR_DOWNLINK: {
    path: (devEUI: string, applicationId: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/generator/commands/${devEUI}/${applicationId}`,
    method: 'POST'
  }
};

export default API;
