import { ServicePathPrefix } from 'types/config';

const API = {
  Login: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/login`,
    method: 'POST'
  },
  SocialLoginUrl: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/social-login`,
    method: 'GET'
  },
  SocialLoginCallback: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/social-login/callback`,
    method: 'POST'
  },
  GetMe: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/me`,
    method: 'GET'
  },
  ForgotPassword: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/forgot-password`,
    method: 'POST'
  },
  ConfirmForgotPassword: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/confirm-forgot-password`,
    method: 'POST'
  },
  VerifyForgotPasswordToken: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/verify-forgot-password-token`,
    method: 'POST'
  },
  RetrieveRefreshToken: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/refresh-token`,
    method: 'GET'
  },
  SignOut: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/sign-out`,
    method: 'POST'
  },
  ConfirmDeleteAccount: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/mobile/confirm-delete-account`,
    method: 'POST'
  },
  DeleteAccount: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/public/mobile/delete-account`,
    method: 'POST'
  }
};

export default API;
