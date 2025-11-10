import { ServicePathPrefix } from 'types/config';

const API = {
  GET_HOLIDAY_TEMPLATES: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template`,
    method: 'GET'
  },
  CREATE_HOLIDAY_TEMPLATE: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template`,
    method: 'POST'
  },
  EDIT_HOLIDAY_TEMPLATE: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template/${id}`,
    method: 'PUT'
  },
  GET_HOLIDAYS: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-recurrence/template/${id}`,
    method: 'GET'
  },
  EDIT_HOLIDAY: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-recurrence/${id}`,
    method: 'PUT'
  },
  DELETE_HOLIDAY: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-recurrence/${id}`,
    method: 'DELETE'
  },
  CREATE_HOLIDAY: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-recurrence`,
    method: 'POST'
  },
  DELETE_HOLIDAY_TEMPLATE: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template/${id}`,
    method: 'DELETE'
  },
  GET_HOLIDAY_TEMPLATE_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template/${id}`,
    method: 'GET'
  },
  GET_UNASSOCIATED_SITES: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-holiday-template/unassociated-sites/${id}`,
    method: 'GET'
  }
};

export default API;
