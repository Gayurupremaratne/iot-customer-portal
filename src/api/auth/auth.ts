import { AxiosResponse } from 'axios';
import axiosServices from 'utils/axios';
import API from './constant';
import {
  AuthResponse,
  ConfirmDeleteAccountPayload,
  DeleteAccountPayload,
  ForgotPasswordPayload,
  LoginPayload,
  PasswordConfirmPayload,
  SocialLoginCallbackPayload,
  SocialLoginPayload
} from 'types/auth';

export const Login = async (payload: LoginPayload): Promise<AxiosResponse<{ data: AuthResponse }>> => {
  const response = await axiosServices(API.Login.path, {
    method: API.Login.method,
    data: payload
  });

  return response;
};

export const GetSocialLoginUrl = async (data: SocialLoginPayload): Promise<AxiosResponse> => {
  const path = data?.token
    ? `${API.SocialLoginUrl.path}/${data.provider}?token=${data?.token}`
    : `${API.SocialLoginUrl.path}/${data.provider}`;
  const response = await axiosServices(path, {
    method: API.SocialLoginUrl.method
  });

  return response;
};

export const SocialLoginCallback = async (data: SocialLoginCallbackPayload): Promise<AxiosResponse<{ data: AuthResponse }>> => {
  const response = await axiosServices(`${API.SocialLoginCallback.path}`, {
    method: API.SocialLoginCallback.method,
    data,
    headers: {
      'Cache-Control': 'no-cache',
      Pragma: 'no-cache',
      Expires: '0'
    }
  });

  return response;
};

export const GetMe = async (): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.GetMe.path}`, {
    method: API.GetMe.method
  });

  return response;
};

export const GetRefreshToken = async (): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.RetrieveRefreshToken.path}`, {
    method: API.RetrieveRefreshToken.method
  });

  return response;
};

export const SignOut = async (): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.SignOut.path}`, {
    method: API.SignOut.method
  });

  return response;
};

export const ForgotPassword = async (payload: ForgotPasswordPayload): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.ForgotPassword.path}`, {
    method: API.ForgotPassword.method,
    data: payload
  });

  return response;
};

export const ConfirmForgotPassword = async (payload: PasswordConfirmPayload): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.ConfirmForgotPassword.path}`, {
    method: API.ConfirmForgotPassword.method,
    data: payload
  });

  return response;
};

export const VerifyForgotPasswordToken = async (payload: { token: string }): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.VerifyForgotPasswordToken.path}`, {
    method: API.VerifyForgotPasswordToken.method,
    data: payload
  });

  return response;
};

export const ConfirmDeleteAccount = async (payload: ConfirmDeleteAccountPayload): Promise<AxiosResponse<any>> => {
  const response = await axiosServices(`${API.ConfirmDeleteAccount.path}`, {
    method: API.ConfirmDeleteAccount.method,
    data: payload
  });

  return response;
};

export const DeleteAccount = async (payload: DeleteAccountPayload): Promise<AxiosResponse> => {
  const response = await axiosServices(`${API.DeleteAccount.path}`, {
    method: API.DeleteAccount.method,
    data: payload
  });

  return response;
};
