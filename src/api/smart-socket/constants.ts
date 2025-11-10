import { ServicePathPrefix } from 'types/config';

const API = {
  GET_SMART_SOCKETS: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/smart-sockets/${hostName}`,
    method: 'GET'
  },
  GET_SMART_SOCKET_ENERGY: {
    path: (hostname: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/smart-sockets/energy-consumption/${hostname}`,
    method: 'GET'
  },
  SEND_SINGLE_DOWNLINK: {
    path: (deviceEUI: string) => `${ServicePathPrefix.LORAWAN_SERVICE}/smart-sockets/downlink/single/${deviceEUI}`,
    method: 'POST'
  },
  SEND_MULTIPLE_DOWNLINKS: {
    path: (applicationId: string, command: string) =>
      `${ServicePathPrefix.LORAWAN_SERVICE}/smart-sockets/downlink/multiple/${applicationId}/${command}`,
    method: 'POST'
  },
  GET_SMART_SOCKET_TYPES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/types?source=SMART_SOCKET`,
    method: 'GET'
  },
  DELETE_SMART_SOCKET: {
    path: (deviceEUI: string) => `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/${deviceEUI}?deviceType=SMART_SOCKET`,
    method: 'DELETE'
  }
};

export default API;
