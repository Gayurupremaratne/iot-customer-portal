import { ServicePathPrefix } from 'types/config';

const API = {
  GET_NOTIFICATIONS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/notifications`,
    method: 'GET'
  }
};

export default API;
