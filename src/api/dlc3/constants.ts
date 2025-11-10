import { ServicePathPrefix } from 'types/config';

const API = {
  UPDATE_SETTINGS: {
    path: (hostName: string, id: string, unitId: string) =>
      `${ServicePathPrefix.ADMIN_SERVICE}/devices/dlc3-unit-settings/${id}/${hostName}/${unitId}`,
    method: 'PATCH'
  }
};

export default API;
