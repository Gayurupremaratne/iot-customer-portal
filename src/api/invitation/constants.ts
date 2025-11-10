import { ServicePathPrefix } from 'types/config';

const API = {
  GET_INVITATIONS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/invitation`,
    method: 'GET'
  },
  SEND_INVITATION: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/invite-user`,
    method: 'POST'
  },
  RESEND_INVITATION: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/re-invite-user/${id}`,
    method: 'PUT'
  },
  DELETE_INVITATION: {
    path: (id: string) => `${ServicePathPrefix.AUTH_SERVICE}/delete-invite/${id}`,
    method: 'DELETE'
  },
  DOWNLOAD_INVITATIONS: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/export-to-excel/invitations`,
    method: 'GET'
  }
};

export default API;
