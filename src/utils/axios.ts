import axios, { HttpStatusCode } from 'axios';
import { ServicePathPrefix, DevelopmentPorts } from 'types/config';
import { useAuthStore } from 'store/auth';
import * as rax from 'retry-axios';
import createAuthRefreshInterceptor from 'axios-auth-refresh';
const BASE_URL = process.env.NEXT_PUBLIC_APP_API_URL;
const axiosServices = axios.create({
  baseURL: BASE_URL,
  withCredentials: true
});

axiosServices.defaults.raxConfig = {
  instance: axiosServices,
  retry: 3,
  retryDelay: 1000,
  backoffType: 'exponential',
  statusCodesToRetry: [
    [429, 429],
    [500, 599]
  ]
};

rax.attach(axiosServices);

export async function handleTokenRefreshError(e: unknown) {
  localStorage.removeItem('auth-storage');
  const { clear } = useAuthStore.getState();
  clear();
  window.location.href = '/';
  return Promise.reject(e);
}

//Axios request interceptor
axiosServices.interceptors.request.use(
  (config) => {
    const { idToken, site } = useAuthStore.getState();
    if (process.env.NEXT_PUBLIC_APP_ENV === 'development') {
      if (config.url?.includes(ServicePathPrefix.ADMIN_SERVICE)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.ADMIN_SERVICE);
      } else if (config.url?.includes(ServicePathPrefix.CMMS_SERVICE)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.CMMS_SERVICE);
      } else if (config.url?.includes(ServicePathPrefix.IMS_SERVICE)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.IMS_SERVICE);
      } else if (config.url?.includes(ServicePathPrefix.MONITORING_SERVICE)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.MONITORING_SERVICE);
      } else if (config.url?.includes(ServicePathPrefix.IMS_ANALYTICS)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.DASHBOARD_SERVICE);
      } else if (config.url?.includes(ServicePathPrefix.CMMS_ANALYTICS)) {
        config.baseURL = config.baseURL?.replace(DevelopmentPorts.AUTH_SERVICE, DevelopmentPorts.DASHBOARD_SERVICE);
      }
    }

    if (config.url?.includes(ServicePathPrefix.LORAWAN_SERVICE)) {
      config.baseURL = process.env.NEXT_PUBLIC_APP_LORA_URL;
    }

    if (config.url?.includes(ServicePathPrefix.MONITORING_SERVICE)) {
      config.baseURL = process.env.NEXT_PUBLIC_APP_MONITORING_URL;
      config.headers.set('x-api-key', process.env.MONITORING_API_KEY);
    }

    if (config.url?.includes(ServicePathPrefix.IMS_ANALYTICS)) {
      config.baseURL = process.env.SERVICE_DASHBOARD_API_URL;
    }
    if (config.url?.includes(ServicePathPrefix.CMMS_ANALYTICS)) {
      config.baseURL = process.env.SERVICE_DASHBOARD_API_URL;
    }

    // Add Authorization and Browser-Time headers using the AxiosHeaders set method
    if (config.headers) {
      config.headers.set('Authorization', `Bearer ${idToken}`);
      config.headers.set('Browser-Time', new Date().toISOString());
      config.headers.set('Browser-Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone);
      config.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      config.headers.set('Pragma', 'no-cache');
      config.headers.set('Expires', '0');

      // Add site hostname to request headers
      if (site) {
        config.headers.set('hostname', site);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const refreshAuthLogic = async (failedRequest: any) => {
  return refreshTokens()
    .then((newToken) => {
      // Update the failed request with the new token
      failedRequest.response.config.headers.Authorization = `Bearer ${newToken}`;
      // retry the request
      return Promise.resolve();
    })
    .catch(async (error) => {
      console.log('Error refreshing token:', error);
      await handleTokenRefreshError(error);
      return Promise.reject(error);
    });
};

// Register the interceptor to axios instance
createAuthRefreshInterceptor(axiosServices, refreshAuthLogic, {
  shouldRefresh: (error) => {
    const config = error?.response?.config;

    // Don't retry if the request is a refresh token request
    if (config?.url?.includes('/public/refresh-token')) {
      return false;
    }

    // Only retry on 401
    return error?.response?.status === HttpStatusCode.Unauthorized;
  }
});

const refreshTokens = async () => {
  try {
    const response = await axiosServices.get(`${ServicePathPrefix.AUTH_SERVICE}/public/refresh-token`);
    if (response.status === HttpStatusCode.Ok && response?.data?.data) {
      useAuthStore.setState({
        isAuthenticated: true,
        accessToken: response.data?.data.accessToken || '',
        expiresIn: response.data?.data.expiresIn || 0,
        idToken: response.data?.data.idToken
      });
      return response.data?.data.idToken || '';
      // eslint-disable-next-line no-else-return
    } else {
      throw new Error('Invalid refresh token response');
    }
  } catch (e) {
    console.error('Error refreshing token:', e);
    await handleTokenRefreshError(e);
    throw e;
  }
};

export default axiosServices;
