import { useMutation } from '@tanstack/react-query';
import {
  Login,
  GetSocialLoginUrl,
  SocialLoginCallback,
  GetMe,
  GetRefreshToken,
  SignOut,
  ForgotPassword,
  ConfirmForgotPassword,
  DeleteAccount,
  ConfirmDeleteAccount,
  VerifyForgotPasswordToken
} from 'api/auth/auth';
import { AxiosResponse } from 'axios';
import { enqueueSnackbar } from 'notistack';
import {
  AuthResponse,
  ConfirmDeleteAccountPayload,
  DeleteAccountPayload,
  ForgotPasswordPayload,
  LoginPayload,
  PasswordConfirmPayload,
  SocialLoginPayload
} from 'types/auth';
import pkceChallenge from 'pkce-challenge';
import { useRouter } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { defineAbilitiesFor } from 'utils/casl/ability';
import { useUserAbilityStore } from 'store/permissions';
import { GetCustomer, GetCustomers } from 'api/customer/customer';
import { ExtendedAxiosError, UseParams } from 'types/common';
import { useCustomerStore } from 'store/customer';
import { useCommonStore } from 'store/common';
import { GetRole } from 'api/role/role';
import { RoleParams } from 'types/role';
import { ChatTokenFetch } from 'types/service-request';
import { GetChatToken } from 'api/service-request/service-request';
import { useFirebaseStore } from 'store/firebase';
import { handleTokenRefreshError } from 'utils/axios';
import { initSocket } from 'hooks/dashboard-sockets/sockert-server';
import { useSocketStore } from 'store/socket';

const setAuthState = async (data: AuthResponse) => {
  try {
    const expiresInSeconds = data.expiresIn || 0;
    const expiresAt = Date.now() + expiresInSeconds * 1000;
    useAuthStore.setState({
      isAuthenticated: true,
      accessToken: data.accessToken || '',
      expiresIn: expiresAt,
      idToken: data.idToken
    });

    const userData = await GetMe();
    const abilities = defineAbilitiesFor(userData.data.data.role.RolePermission);

    useUserAbilityStore.setState({
      abilities: abilities
    });

    useAuthStore.setState({
      userPermissionsFetched: true
    });

    if (!userData.data.data?.organization?.masterOrganization) {
      const customer = await GetCustomer(userData.data.data.organization.id);

      if (!customer?.data) {
        throw new Error('Error fetching customer data');
      }

      useCustomerStore.setState({
        customers: [customer.data]
      });
    } else {
      const customerParams: UseParams = {
        pageNumber: 1,
        perPage: 1000
      };

      const customerList = await GetCustomers(customerParams);

      if (!customerList?.data) {
        throw new Error('Error fetching customer data');
      }

      useCustomerStore.setState({
        customers: customerList?.data
      });
    }

    if (userData.data.data.id) {
      const tokenParams: ChatTokenFetch = {
        userId: userData.data.data.id,
        role: 'user'
      };

      try {
        const socket = initSocket(data.accessToken, userData.data.data.id);
        useSocketStore.getState().setSocket(socket);
      } catch (socketError) {
        useSocketStore.getState().setSocket(null);
      }

      try {
        const firebaseToken = await GetChatToken(tokenParams);
        useFirebaseStore.setState({
          firebaseToken: firebaseToken
        });
      } catch (chatTokenError) {
        useFirebaseStore.setState({
          firebaseToken: null
        });
      }
    }

    const roleParams: RoleParams = {
      pageNumber: 1,
      perPage: 1000
    };

    const roles = await GetRole(roleParams);

    if (!userData?.data?.data) {
      throw new Error('Error fetching user data');
    }

    useAuthStore.setState({
      user: userData.data.data,
      roles: roles.data
    });
  } catch (error) {
    enqueueSnackbar('Something went wrong', { variant: 'error' });
    console.error(error);
  }
};

export const useLogin = () => {
  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      return await Login(payload);
    },
    async onSuccess({ data }) {
      if (data?.data) {
        await setAuthState(data.data);
      }
    },
    onError: () => {
      enqueueSnackbar('Invalid email or password', { variant: 'error' });
    }
  });
};

export const useSocialLogin = () => {
  return useMutation({
    mutationFn: async (provider: SocialLoginPayload) => {
      return await GetSocialLoginUrl(provider);
    },
    async onSuccess(response) {
      if (response.data.success && response.data.data) {
        const challenge = await pkceChallenge();
        localStorage.setItem('verifier', encodeURIComponent(challenge.code_verifier));
        window.location.replace(`${response.data.data}&code_challenge=${encodeURIComponent(challenge.code_challenge)}`);
      }
    },
    onError: () => {
      enqueueSnackbar('Something went wrong', { variant: 'error' });
    }
  });
};

export const useSocialLoginCallback = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: async (code: string) => {
      const codeVerifier = localStorage.getItem('verifier');
      if (!codeVerifier) {
        throw new Error();
      }
      return await SocialLoginCallback({ code, codeVerifier: codeVerifier! });
    },
    async onSuccess({ data }: AxiosResponse) {
      await setAuthState(data.data);
      localStorage.removeItem('verifier');
      router.replace('/site-summary');
    },
    onError() {
      enqueueSnackbar('Something went wrong', { variant: 'error' });
      localStorage.removeItem('verifier');
      router.replace('/');
    }
  });
};

export const useRefresh = () => {
  return useMutation({
    mutationFn: async () => {
      return await GetRefreshToken();
    },
    async onSuccess({ data }) {
      return await setAuthState(data.data);
    },
    async onError(e) {
      await handleTokenRefreshError(e);
      throw e;
    }
  });
};

export const useSignOut = () => {
  const { clear } = useAuthStore();
  const { clearCommonStore } = useCommonStore();
  return useMutation({
    mutationFn: async () => {
      return await SignOut();
    },
    onSuccess() {
      clear();
      clearCommonStore();
      window.location.href = '/';
    },
    onError() {
      clear();
      window.location.href = '/';
    }
  });
};

export const useForgotPassword = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (payload: ForgotPasswordPayload) => {
      return await ForgotPassword(payload);
    },
    onSuccess: async () => {
      const message = 'Check your email for the reset password link';
      enqueueSnackbar(message, { variant: 'success' });
      router.push('/check-mail');
    },
    onError: (error: any) => {
      const message = error?.response?.data?.data?.message?.message || 'Failed to send the password reset email. Please try again.';
      if (message == 'User not found') {
        enqueueSnackbar('We couldn’t find an account with that email address. Please check and try again.', { variant: 'error' });
        return;
      }

      enqueueSnackbar(message, { variant: 'error' });
    }
  });
};

export const useConfirmForgotPassword = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (payload: PasswordConfirmPayload) => {
      return await ConfirmForgotPassword(payload);
    },
    onSuccess: async () => {
      enqueueSnackbar('Password has been successfully reset.', { variant: 'success' });
      router.push('/login');
    },
    onError: (error: ExtendedAxiosError) => {
      const responseMessage = error?.response?.data?.data?.message?.message || 'Failed to update password';
      enqueueSnackbar(responseMessage, { variant: 'error' });
    }
  });
};

// export const useVerifyEmail = () => {
//   const { clear } = useAuthStore();
//   return useMutation({
//     mutationFn: async () => {
//       return await SignOut();
//     },
//     onSuccess() {
//       clear();
//       window.location.href = '/';
//     },
//     onError() {
//       clear();
//       window.location.href = '/';
//     }
//   });
// };

export const useConfirmDeleteAccount = () => {
  return useMutation({
    mutationFn: async (payload: ConfirmDeleteAccountPayload) => {
      return await ConfirmDeleteAccount(payload);
    },
    onSuccess: async () => {
      enqueueSnackbar('Your account has been deleted', { variant: 'success' });
    },
    onError: (error: ExtendedAxiosError) => {
      const responseMessage = error?.response?.data?.data?.message?.message || 'Something went wrong';

      enqueueSnackbar(responseMessage, { variant: 'error' });
    }
  });
};

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: async (payload: DeleteAccountPayload) => {
      return await DeleteAccount(payload);
    },
    onSuccess: async () => {
      enqueueSnackbar('Email has been sent', { variant: 'success' });
    },
    onError: (error: ExtendedAxiosError) => {
      const responseMessage = error?.response?.data?.data?.message?.message || 'Failed to send to email';
      enqueueSnackbar(responseMessage, { variant: 'error' });
    }
  });
};

export const useCheckToken = () => {
  return useMutation({
    mutationFn: async (payload: { token: string }) => {
      return await VerifyForgotPasswordToken(payload);
    },
    onSuccess: async () => {
      return true;
    },
    onError: (error: ExtendedAxiosError) => {
      return error;
    }
  });
};
