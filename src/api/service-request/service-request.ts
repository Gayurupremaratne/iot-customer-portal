import axios, { AxiosResponse } from 'axios';
import { PaginatedResponse, UseParams } from 'types/common';
import axiosServices from 'utils/axios';
import API from './constants';
import {
  ChatTokenFetch,
  CreateServiceRequest,
  CreateSRNotification,
  NotificationReadState,
  ResourceDelete,
  ResponsibleUser,
  ServiceRequest,
  SRTimelineItem,
  TokenResponse,
  UpdateServiceRequest,
  UpdateSRStatus,
  UpdateSRStatusToAck
} from 'types/service-request';
import { User } from 'types/auth';
import { MediaContent, SignedUrl } from 'types/media-content.type';

export const GetServiceRequests = async (payload: UseParams): Promise<AxiosResponse<PaginatedResponse<ServiceRequest>>> => {
  const { data } = await axiosServices(API.GET_SRS.path, {
    method: API.GET_SRS.method,
    params: payload
  });
  return data;
};

export const GetUsersFromRole = async (role: string): Promise<AxiosResponse<User[]>> => {
  const { data } = await axiosServices(API.GET_USERS.path(role), {
    method: API.GET_USERS.method
  });
  return data.data;
};

export const GetResponsibleUsers = async (): Promise<AxiosResponse<ResponsibleUser[]>> => {
  const { data } = await axiosServices(API.GET_RESPONSIBLE_USERS.path, {
    method: API.GET_RESPONSIBLE_USERS.method
  });
  return data.data;
};

export const CreateSR = async (payload: CreateServiceRequest): Promise<AxiosResponse<ServiceRequest>> => {
  const response = await axiosServices(API.CREATE_SR.path, {
    method: API.CREATE_SR.method,
    data: payload
  });

  return response;
};

export const UpdateSR = async (payload: UpdateServiceRequest, hostName: string): Promise<AxiosResponse<ServiceRequest>> => {
  const response = await axiosServices(API.UPDATE_SR.path(hostName), {
    method: API.UPDATE_SR.method,
    data: payload
  });

  return response;
};

export const GetServiceRequestFromID = async (id: string): Promise<AxiosResponse<ServiceRequest>> => {
  const { data } = await axiosServices(API.GET_SR_BY_ID.path(id), {
    method: API.GET_SR_BY_ID.method
  });
  return data.data;
};

export const GetTimelineDataFromID = async (id: string): Promise<AxiosResponse<SRTimelineItem>> => {
  const { data } = await axiosServices(API.GET_TIMELINE_BY_ID.path(id), {
    method: API.GET_TIMELINE_BY_ID.method
  });
  return data.data;
};

export const SRUpdateStatus = async (payload: UpdateSRStatus, hostName: string): Promise<AxiosResponse<ServiceRequest>> => {
  const response = await axiosServices(API.UPDATE_SR_STATUS.path(hostName), {
    method: API.UPDATE_SR_STATUS.method,
    data: payload
  });

  return response;
};

export const SRUpdateStatusToAck = async (payload: UpdateSRStatusToAck, hostName: string): Promise<AxiosResponse<ServiceRequest>> => {
  const response = await axiosServices(API.UPDATE_SR_STATUS_TO_ACK.path(hostName), {
    method: API.UPDATE_SR_STATUS_TO_ACK.method,
    data: payload
  });

  return response;
};

export const SROverrideStatus = async (payload: UpdateSRStatus, hostName: string): Promise<AxiosResponse<ServiceRequest>> => {
  const response = await axiosServices(API.OVERRIDE_SR_STATUS.path(hostName), {
    method: API.OVERRIDE_SR_STATUS.method,
    data: payload
  });

  return response;
};

export const getPreSignedUrl = async (payload: MediaContent): Promise<AxiosResponse<SignedUrl>> => {
  const { data } = await axiosServices(API.ATTACHMENT_UPLOAD.path, {
    method: API.ATTACHMENT_UPLOAD.method,
    data: payload
  });
  return data;
};

export const uploadFiletoS3 = async (file: File, signedUrl: string): Promise<AxiosResponse> => {
  const response = await axios.put(signedUrl, file);
  return response;
};

export const SendSRNotification = async (payload: CreateSRNotification) => {
  const response = await axiosServices(API.CREATE_SR_NOTIFICATION.path, {
    method: API.CREATE_SR_NOTIFICATION.method,
    data: payload
  });

  return response;
};

export const GetChatToken = async (payload: ChatTokenFetch): Promise<AxiosResponse<TokenResponse>> => {
  const { data } = await axiosServices(API.GET_CHAT_TOKEN.path, {
    method: API.GET_CHAT_TOKEN.method,
    data: payload
  });
  return data.data;
};

export const UpdateReadState = async (payload: NotificationReadState) => {
  const response = await axiosServices(API.UPDATE_READ_NOTIFICATION.path, {
    method: API.UPDATE_READ_NOTIFICATION.method,
    data: payload
  });

  return response;
};

export const deleteCMMSResource = async (srId: string, resourceObj: ResourceDelete) => {
  return await axiosServices(API.DELETE_CMMS_RESOURCES.path(srId), {
    method: API.DELETE_CMMS_RESOURCES.method,
    data: resourceObj
  });
};
