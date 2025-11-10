import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { Unit } from 'types/unit';
import { Dlc3GlobalSettings } from 'types/site';

export const UpdateDlc3UnitSettings = async (payload: {
  id: string;
  hostName: string;
  data: Dlc3GlobalSettings;
}): Promise<AxiosResponse<Unit>> => {
  const response = await axiosServices(API.UPDATE_SETTINGS.path(payload.hostName, payload.id, payload.data.unit_id.toString()), {
    method: API.UPDATE_SETTINGS.method,
    data: payload.data
  });
  return response;
};
