import { ServicePathPrefix } from 'types/config';

const API = {
  GET_USERS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/user`,
    method: 'GET'
  },
  GET_USER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/user/${id}`,
    method: 'GET'
  },
  CREATE_USER: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/user`,
    method: 'POST'
  },
  EDIT_USER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/user/${id}`,
    method: 'PUT'
  },
  DELETE_USER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/user/${id}`,
    method: 'DELETE'
  },
  GET_MASTER_ORGANIZATION_USERS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/user/master-organization-users`,
    method: 'GET'
  },
  DOWNLOAD_USERS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/export-to-excel/users`,
    method: 'GET'
  }
};

export default API;
