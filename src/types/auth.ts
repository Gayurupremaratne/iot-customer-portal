import { ReactNode } from 'react';
import { Customer } from './customer';
import { Permission } from './user-permissions';
import { Role } from './role';

export type GuardProps = {
  children: ReactNode;
};

export type UserProfile = {
  id?: string;
  email?: string;
  avatar?: string;
  image?: string;
  name?: string;
  role?: string;
  tier?: string;
};

export interface LoginPayload {
  email: string;
  password: string;
  token?: string;
}

export interface User {
  id: string;
  email: string;
  organizationId?: string;
  firstName: string;
  lastName: string;
  avatar: string;
  role_id?: number;
  createdAt: string;
  permission?: Permission[];
  organization?: Customer;
  role?: Role;
}

export interface AuthResponse {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
  idToken: string;
}

export enum SocialLogin {
  MICROSOFT = 'Microsoft',
  GOOGLE = 'Google',
  APPLE = 'SignInWithApple'
}
export interface SocialLoginPayload {
  token?: string;
  provider: 'Microsoft' | 'Google' | 'SignInWithApple';
}

export interface SocialLoginCallbackPayload {
  code: string;
  codeVerifier: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface PasswordConfirmPayload {
  email: string;
  password: string;
  token: string;
}

export interface DeleteAccountPayload {
  email: string;
}

export interface ConfirmDeleteAccountPayload {
  email: string;
  token: string;
}
