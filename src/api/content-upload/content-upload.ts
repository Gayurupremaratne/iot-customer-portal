import axios, { AxiosResponse } from 'axios';
import { MediaContent, SignedUrl } from 'types/media-content.type';
import axiosServices from 'utils/axios';
import API from './constant';

export const uploadFile = async (file: File, signedUrl: string): Promise<AxiosResponse> => {
  const response = await axios.put(signedUrl, file);
  return response;
};

export const getSignedUrl = async (payload: MediaContent): Promise<AxiosResponse<SignedUrl>> => {
  const { data } = await axiosServices(API.STATIC_CONTENT_UPLOAD.path, {
    method: API.STATIC_CONTENT_UPLOAD.method,
    data: payload
  });
  return data;
};
