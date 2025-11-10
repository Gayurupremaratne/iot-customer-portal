import { AxiosResponse } from 'axios';
import { PaginatedResponse, UseParams } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import { Notification } from 'types/notification';

export const GetNotifications = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Notification>>> => {
  const { data } = await axiosServices(API.GET_NOTIFICATIONS.path, {
    method: API.GET_NOTIFICATIONS.method,
    params: payload
  });
  return data.data.data;
};
