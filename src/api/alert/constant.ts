import { ServicePathPrefix } from 'types/config';

const API = {
  GET_ALERT_TYPE: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/alert/alert-types`,
    method: 'GET'
  }
};

export default API;
