import { ServicePathPrefix } from 'types/config';

const API = {
  GET_CUSTOMERS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/organization`,
    method: 'GET'
  },
  GET_CUSTOMER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/organization/${id}`,
    method: 'GET'
  },
  CREATE_CUSTOMER: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/organization`,
    method: 'POST'
  },
  EDIT_CUSTOMER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/organization/${id}`,
    method: 'PUT'
  },
  DELETE_CUSTOMER: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/organization/${id}`,
    method: 'DELETE'
  }
};

export default API;
