import { ServicePathPrefix } from 'types/config';

const API = {
  GET_SITES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site`,
    method: 'GET'
  },
  REFRESH: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site/readings`,
    method: 'GET'
  },
  GET_SITE: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/site/${hostName}`,
    method: 'GET'
  },
  CREATE_SITE: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site`,
    method: 'POST'
  },
  EDIT_SITE: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/site/${id}`,
    method: 'PUT'
  },
  DELETE_SITE: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/site/${id}`,
    method: 'DELETE'
  },
  GET_SITES_FOR_FILTER: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site/get-sites`,
    method: 'GET'
  }
};

export default API;
