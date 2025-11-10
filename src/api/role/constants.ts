import { ServicePathPrefix } from 'types/config';

const API = {
  GET_ROLES: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/role`,
    method: 'GET'
  },
  GET_PERMISSIONS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/permissions`,
    method: 'GET'
  },
  GET_ROLE: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/role/${id}`,
    method: 'GET'
  },
  CREATE_ROLE: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/role`,
    method: 'POST'
  },
  EDIT_ROLE: {
    path: (id: number) => `${ServicePathPrefix.AUTH_SERVICE}/role/${id}`,
    method: 'PUT'
  },
  DELETE_ROLE: {
    path: (id: number) => `${ServicePathPrefix.AUTH_SERVICE}/role/${id}`,
    method: 'DELETE'
  },
  DOWNLOAD_ROLES: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/export-to-excel/roles`,
    method: 'GET'
  }
};

export default API;
