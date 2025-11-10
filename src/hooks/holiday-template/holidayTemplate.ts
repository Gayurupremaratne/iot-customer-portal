import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import {
  CreateHoliday,
  CreateHolidayTemplate,
  DeleteHoliday,
  DeleteHolidayTemplate,
  EditHoliday,
  EditHolidayTemplate,
  GetHolidays,
  GetHolidayTemplateById,
  GetHolidayTemplates,
  GetUnAssociatedSites
} from 'api/holiday-template/holidayTemplate';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, ResponseType, UseParams } from 'types/common';
import { Holiday, HolidayTemplate, Reoccurence } from 'types/holidayTemplate';
import { QueryKeys } from 'types/query-keys';
import { Site } from 'types/site';

export const useGetHolidayTemplates = (payload: UseParams, enabled?: boolean): UseQueryResult<PaginatedResponse<HolidayTemplate>> => {
  return useQuery({
    queryKey: [QueryKeys.HOLIDAY_TEMPLATE],
    queryFn: async () => {
      const data = await GetHolidayTemplates(payload);
      return data;
    },
    enabled: enabled
  });
};

export const useAddHolidayTemplate = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: HolidayTemplate) => {
      const response = CreateHolidayTemplate(payload);
      return response;
    },
    onSuccess() {
      enqueueSnackbar('Holiday Template Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY_TEMPLATE] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 400) {
          enqueueSnackbar(message?.message ? message?.message : 'Template with the same name already exists', { variant: 'error' });
        }
      }
    }
  });
};

export const useEditHolidayTemplate = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: HolidayTemplate }) => {
      return EditHolidayTemplate(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Holiday Template Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY_TEMPLATE] });
    },
    onError: (data: ResponseType) => {
      if (data.data) {
        const { statusCode, message } = data?.data ?? {};
        if (statusCode && message && statusCode === 500) {
          enqueueSnackbar('Failed to update holiday template', { variant: 'error' });
        } else {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to update holiday template', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update holiday template', { variant: 'error' });
      }
    }
  });
};

export const useGetHolidays = (id: string, payload: UseParams): UseQueryResult<PaginatedResponse<Holiday>> => {
  return useQuery({
    queryKey: [QueryKeys.HOLIDAY, payload],
    queryFn: async () => {
      const data = await GetHolidays(id, payload);
      return data;
    }
  });
};

export const useEditHoliday = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Reoccurence }) => {
      return EditHoliday(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Holiday Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY] });
    },
    onError: (data: ResponseType) => {
      if (data.data) {
        const { statusCode, message } = data?.data ?? {};
        if (statusCode && message && statusCode === 500) {
          enqueueSnackbar('Failed to update holiday', { variant: 'error' });
        } else {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to update holiday', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update holiday', { variant: 'error' });
      }
    }
  });
};

export const useAddHoliday = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Reoccurence) => {
      return CreateHoliday(payload);
    },
    onSuccess() {
      enqueueSnackbar('Holiday Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 400) {
          enqueueSnackbar(message?.message ? message?.message : 'Holiday with the same description already exists', { variant: 'error' });
        }
      }
    }
  });
};

export const useDeleteHoliday = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteHoliday(id);
    },
    onSuccess() {
      enqueueSnackbar('Holiday deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.BadRequest) {
          enqueueSnackbar(message?.message ?? 'Failed to update holiday', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to delete holiday', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to delete holiday', { variant: 'error' });
      }
    }
  });
};
export const useDeleteHolidayTemplate = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteHolidayTemplate(id);
    },
    onSuccess() {
      enqueueSnackbar('Holiday template deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.HOLIDAY_TEMPLATE] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete holiday template', { variant: 'error' });
    }
  });
};

export const useGetHolidayTemplateById = (id: string): UseQueryResult<HolidayTemplate> => {
  return useQuery({
    staleTime: 0,
    queryKey: [QueryKeys.SINGLE_HOLIDAY_TEMPLATE, id],
    queryFn: async () => {
      const response = await GetHolidayTemplateById(id);
      return response.data;
    },
    enabled: !!id
  });
};

export const useGetUnassociatedSites = (id: string): UseQueryResult<PaginatedResponse<Site>> => {
  return useQuery({
    queryKey: [QueryKeys.UNASSOCIATED_SITES],
    queryFn: async () => {
      const data = await GetUnAssociatedSites(id);
      return data;
    },
    enabled: !!id
  });
};
