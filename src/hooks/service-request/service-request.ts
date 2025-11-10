import { UseQueryResult, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CreateSR,
  deleteCMMSResource,
  GetChatToken,
  getPreSignedUrl,
  GetResponsibleUsers,
  GetServiceRequestFromID,
  GetServiceRequests,
  GetTimelineDataFromID,
  GetUsersFromRole,
  SendSRNotification,
  SROverrideStatus,
  SRUpdateStatus,
  SRUpdateStatusToAck,
  UpdateReadState,
  UpdateSR
} from 'api/service-request/service-request';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { User } from 'types/auth';
import { ExtendedAxiosError, PaginatedResponse, UseParams } from 'types/common';
import { MediaContent } from 'types/media-content.type';
import { QueryKeys } from 'types/query-keys';
import {
  ChatTokenFetch,
  CreateServiceRequest,
  CreateSRNotification,
  NotificationReadState,
  ResourceDelete,
  ResponsibleUser,
  ServiceRequest,
  SRTimelineItem,
  UpdateServiceRequest,
  UpdateSRStatus,
  UpdateSRStatusToAck
} from 'types/service-request';

export const useGetServiceRequests = (params: UseParams): UseQueryResult<PaginatedResponse<ServiceRequest>> => {
  return useQuery({
    queryKey: [QueryKeys.SERVICE_REQUEST, params],
    queryFn: async () => {
      const response = await GetServiceRequests(params);
      return response;
    }
  });
};

export const useGetUsersFromRole = (role: string): UseQueryResult<User[]> => {
  return useQuery({
    queryKey: [QueryKeys.DISPATCH],
    queryFn: async () => {
      const response = await GetUsersFromRole(role);
      return response;
    }
  });
};

export const useResponsibleUsersFromRole = (): UseQueryResult<ResponsibleUser[]> => {
  return useQuery({
    queryKey: [QueryKeys.RESPONSIBLE_USER],
    queryFn: async () => {
      const response = await GetResponsibleUsers();
      return response;
    }
  });
};

export const useGetTechniciansFromRole = (role: string): UseQueryResult<User[]> => {
  return useQuery({
    queryKey: [QueryKeys.TECHNICIAN],
    queryFn: async () => {
      const response = await GetUsersFromRole(role);
      return response;
    }
  });
};

export const useCreateSR = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateServiceRequest) => {
      return CreateSR(payload);
    },
    onSuccess() {
      enqueueSnackbar('Service Request Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SERVICE_REQUEST] });
      client.invalidateQueries({ queryKey: [QueryKeys.SINGLE_INCIDENT] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to create Service Request', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to create Service Request', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to create Service Request', { variant: 'error' });
      }
    }
  });
};

export const useUpdateSR = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateServiceRequest }) => {
      return UpdateSR(payload, id);
    },
    onSuccess() {
      enqueueSnackbar('Service Request Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SERVICE_REQUEST] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to edit Service Request', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to edit Service Request', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to edit Service Request', { variant: 'error' });
      }
    }
  });
};

export const useGetServiceRequestByID = (id: string): UseQueryResult<ServiceRequest> => {
  return useQuery({
    queryKey: [QueryKeys.SINGLE_SERVICE_REQUEST],
    queryFn: async () => {
      const response = await GetServiceRequestFromID(id);
      return response;
    }
  });
};

export const useTimelineDataByID = (id: string): UseQueryResult<SRTimelineItem> => {
  return useQuery({
    queryKey: [QueryKeys.SERVICE_REQUEST_TIMELINE],
    queryFn: async () => {
      const response = await GetTimelineDataFromID(id);
      return response;
    }
  });
};

export const useUpdateSRStatus = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSRStatus }) => {
      return SRUpdateStatus(payload, id);
    },
    onSuccess() {
      enqueueSnackbar('Service Request Status Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SERVICE_REQUEST] });
      client.invalidateQueries({ queryKey: [QueryKeys.SINGLE_SERVICE_REQUEST] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to update Service Request Status', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to update Service Request Status', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update Service Request Status', { variant: 'error' });
      }
    }
  });
};

export const useUpdateSRStatusToAck = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSRStatusToAck }) => {
      return SRUpdateStatusToAck(payload, id);
    },
    onSuccess() {
      enqueueSnackbar('Service Request Acknowledged', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SERVICE_REQUEST] });
      client.invalidateQueries({ queryKey: [QueryKeys.SINGLE_SERVICE_REQUEST] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to Acknowledge', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to Acknowledge', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to Acknowledge', { variant: 'error' });
      }
    }
  });
};

export const useGetPresignedUrl = () => {
  return useMutation({
    mutationFn: async (payload: MediaContent) => {
      return getPreSignedUrl(payload);
    },
    onError: () => {
      enqueueSnackbar('Something went wrong, please try again', { variant: 'error' });
    }
  });
};

export const useSendNotification = () => {
  return useMutation({
    mutationFn: async (payload: CreateSRNotification) => {
      return SendSRNotification(payload);
    }
  });
};

export const useGetChatToken = (params: ChatTokenFetch): UseQueryResult<string> => {
  return useQuery({
    queryKey: [QueryKeys.SR_CHAT_TOKEN],
    queryFn: async () => {
      const response = await GetChatToken(params);
      return response;
    }
  });
};

export const useUpdateReadState = () => {
  return useMutation({
    mutationFn: async (payload: NotificationReadState) => {
      return UpdateReadState(payload);
    }
  });
};

export const useRemoveCMMSResources = (srId: string) => {
  return useMutation({
    mutationFn: ({ resourceObj }: { resourceObj: ResourceDelete }) => deleteCMMSResource(srId, resourceObj),
    onSuccess() {
      enqueueSnackbar('Attachment Deleted Successfully!', { variant: 'success' });
    },
    onError: (error) => {
      console.error('Error deleting attachment:', error);
    }
  });
};

export const useOverrideSRStatus = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateSRStatus }) => {
      return SROverrideStatus(payload, id);
    },
    onSuccess() {
      enqueueSnackbar('Service Request Status Successfully Overridden', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.SERVICE_REQUEST] });
      client.invalidateQueries({ queryKey: [QueryKeys.SINGLE_SERVICE_REQUEST] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to override Service Request Status', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to override Service Request Status', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to override Service Request Status', { variant: 'error' });
      }
    }
  });
};
