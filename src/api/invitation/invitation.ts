import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constants';
import { PaginatedResponse, UseParams } from 'types/common';
import { Invitation } from 'types/invitation';

export const GetInvitations = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<Invitation>>> => {
  const { data } = await axiosServices(API.GET_INVITATIONS.path, {
    method: API.GET_INVITATIONS.method,
    params: payload
  });
  return data;
};

export const SendInvitation = async (payload: Invitation): Promise<AxiosResponse<Invitation>> => {
  const response = await axiosServices(API.SEND_INVITATION.path, {
    method: API.SEND_INVITATION.method,
    data: payload
  });

  return response;
};

export const ResendInvitation = async (id: string, payload: Invitation): Promise<AxiosResponse<Invitation>> => {
  const response = await axiosServices(API.RESEND_INVITATION.path(id), {
    method: API.RESEND_INVITATION.method,
    data: payload
  });

  return response;
};

export const DeleteInvitation = async (id: string): Promise<AxiosResponse<Invitation>> => {
  const response = await axiosServices(API.DELETE_INVITATION.path(id), {
    method: API.DELETE_INVITATION.method
  });
  return response;
};

export const DownloadInvitations = async (): Promise<AxiosResponse<Blob>> => {
  const response = await axiosServices(API.DOWNLOAD_INVITATIONS.path, {
    method: API.DOWNLOAD_INVITATIONS.method,
    responseType: 'blob'
  });
  return response;
};
