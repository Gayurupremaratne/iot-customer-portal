import { ServicePathPrefix } from 'types/config';

const API = {
  PATCH: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/unit-settings`,
    method: 'PATCH'
  }
};

export default API;
