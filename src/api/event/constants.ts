import { ServicePathPrefix } from 'types/config';

const API = {
  GET_EVENTS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-events`,
    method: 'GET'
  },
  EDIT_EVENTS: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-events/${id}`,
    method: 'PUT'
  },
  DELETE_EVENTS: {
    path: (id: string) => `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-events/${id}`,
    method: 'DELETE'
  },
  CREATE_EVENTS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/dlc3-events`,
    method: 'POST'
  }
};

export default API;
