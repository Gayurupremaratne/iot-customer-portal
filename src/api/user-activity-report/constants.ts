import { ServicePathPrefix } from 'types/config';

const API = {
  CREATE_ACTIVITY_LOG: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs`,
    method: 'POST'
  },
  GET_ALL_ACTIVITY_LOGS: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs`,
    method: 'GET'
  },
  GET_USER_LIST_BY_HOSTNAME: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs/user-list/${hostName}`,
    method: 'GET'
  },
  GET_UNIT_LIST_BY_HOSTNAME: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs/user-list/${hostName}/units`,
    method: 'GET'
  }
};

export default API;
