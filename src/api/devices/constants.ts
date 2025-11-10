import { ServicePathPrefix } from 'types/config';

const API = {
  GET_DEVICES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/devices`,
    method: 'GET'
  },
  GET_DEVICE: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/devices/${id}`,
    method: 'GET'
  },
  GET_DEVICE_TYPES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/device-type`,
    method: 'GET'
  },
  GET_DEVICE_MAPPINGS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/devices/map`,
    method: 'GET'
  },
  CREATE_DEVICE_MAPPING: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/devices/map`,
    method: 'POST'
  },
  GET_DEVICE_ATTRIBUTES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/attributes`,
    method: 'GET'
  },
  CREATE_DEVICES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/devices`,
    method: 'POST'
  },
  EDIT_DEVICES: {
    path: (id: string, hostname: string) => `${ServicePathPrefix.ADMIN_SERVICE}/devices/${id}/${hostname}`,
    method: 'PATCH'
  },
  DELETE_DEVICES: {
    path: (id: string, hostname: string, monitoringEnvironment: string) =>
      `${ServicePathPrefix.ADMIN_SERVICE}/devices/${id}/${hostname}/${monitoringEnvironment}`,
    method: 'DELETE'
  }
};

export default API;
