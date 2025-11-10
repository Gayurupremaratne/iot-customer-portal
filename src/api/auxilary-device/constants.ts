import { ServicePathPrefix } from 'types/config';

const API = {
  CREATE_AUXILARY_DEVICE: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices`,
    method: 'POST'
  },
  EDIT_AUXILARY_DEVICE: {
    path: (deviceEUI: string) => `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/${deviceEUI}`,
    method: 'PATCH'
  },
  DELETE_AUXILARY_DEVICE: {
    path: (devEUI: string) => `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/${devEUI}`,
    method: 'DELETE'
  },
  GET_AUXILARY_DEVICE_INFO: {
    path: (devEUI: string) => `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/${devEUI}`,
    method: 'GET'
  },
  GET_AUXILARY_DEVICE_BY_APPLICATION_ID: {
    path: (applicationId: string, tag: string) =>
      `${ServicePathPrefix.ADMIN_SERVICE}/auxilary-devices/application/${applicationId}/tag/${tag}`,
    method: 'GET'
  }
};

export default API;
