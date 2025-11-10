import { ServicePathPrefix } from 'types/config';

const API = {
  GET_PROTOCOLS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/com-protocol`,
    method: 'GET'
  }
};

export default API;
