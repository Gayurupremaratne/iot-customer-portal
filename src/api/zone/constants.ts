import { ServicePathPrefix } from 'types/config';

const API = {
  GET_ZONES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/zone`,
    method: 'GET'
  },
  CREATE_ZONES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/zone`,
    method: 'POST'
  },
  EDIT_ZONES: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/zone/${id}`,
    method: 'PATCH'
  },
  DELETE_ZONES: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/zone/${id}`,
    method: 'DELETE'
  }
};

export default API;
