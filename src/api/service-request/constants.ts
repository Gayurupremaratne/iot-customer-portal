import { ServicePathPrefix } from 'types/config';

const API = {
  GET_SRS: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/service-request`,
    method: 'GET'
  },
  CREATE_SR: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/service-request`,
    method: 'POST'
  },
  UPDATE_SR: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/${id}`,
    method: 'PATCH'
  },
  GET_USERS: {
    path: (role: string) => `${ServicePathPrefix.AUTH_SERVICE}/user/${role}`,
    method: 'GET'
  },
  GET_RESPONSIBLE_USERS: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/service-request/responsible-users`,
    method: 'GET'
  },
  GET_SR_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/${id}`,
    method: 'GET'
  },
  GET_TIMELINE_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/timeline/${id}`,
    method: 'GET'
  },
  UPDATE_SR_STATUS: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/${id}/status`,
    method: 'PATCH'
  },
  UPDATE_SR_STATUS_TO_ACK: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/public/${id}/acknowledge`,
    method: 'PATCH'
  },
  OVERRIDE_SR_STATUS: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/${id}/status/override`,
    method: 'PATCH'
  },
  ATTACHMENT_UPLOAD: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/media-content/signed-url`,
    method: 'POST'
  },
  CREATE_SR_NOTIFICATION: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/notifications`,
    method: 'POST'
  },
  GET_CHAT_TOKEN: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/firebase/create-custom-token`,
    method: 'POST'
  },
  UPDATE_READ_NOTIFICATION: {
    path: `${ServicePathPrefix.CMMS_SERVICE}/notifications/read`,
    method: 'PATCH'
  },
  DELETE_CMMS_RESOURCES: {
    path: (id: string) => `${ServicePathPrefix.CMMS_SERVICE}/service-request/${id}/delete-resources`,
    method: 'PATCH'
  }
};

export default API;
