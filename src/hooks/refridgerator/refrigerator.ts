import { UseQueryResult, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AddConfiguration,
  GetConfigurationByHostName,
  UpdateConfiguration,
  GetChartDataByEUI,
  ExportCSVChartDataByEUI
} from 'api/refrigerator/refrigerator';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError } from 'types/common';
import { QueryKeys } from 'types/query-keys';
import { RefrigeratorConfig, RefrigeratorConfigFormValues, UpdateRefrigeratorConfigPayload } from 'types/refrigerator-config';

export const useRefrigeratorConfiguration = (hostName: string): UseQueryResult<RefrigeratorConfig> => {
  return useQuery({
    queryKey: [QueryKeys.REFRIGERATOR_CONFIGURATION, hostName],
    queryFn: async () => {
      const response = await GetConfigurationByHostName(hostName);
      return response?.data;
    }
  });
};

export const useAddRefrigeratorConfiguration = (hostName: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: RefrigeratorConfigFormValues) => {
      return AddConfiguration(payload);
    },
    onSuccess() {
      enqueueSnackbar('Refrigerator Configuration Added', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.REFRIGERATOR_CONFIGURATION, hostName] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to add Refrigerator Configuration', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to add Refrigerator Configuration', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to add Refrigerator Configuration', { variant: 'error' });
      }
    }
  });
};

export const useUpdateRefrigeratorConfiguration = (hostName: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpdateRefrigeratorConfigPayload) => {
      return UpdateConfiguration(hostName, payload);
    },
    onSuccess() {
      enqueueSnackbar('Refrigerator Configuration Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.REFRIGERATOR_CONFIGURATION, hostName] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === HttpStatusCode.UnprocessableEntity) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to update Refrigerator Configuration', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to update Refrigerator Configuration', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to update Refrigerator Configuration', { variant: 'error' });
      }
    }
  });
};

export const useGetChartDataByEUI = (eui: string, startDate: string, endDate: string) => {
  return useQuery({
    queryKey: [QueryKeys.REFRIGERATION_CHART_DATA, eui, startDate, endDate],
    queryFn: async () => {
      const response = await GetChartDataByEUI(eui, startDate, endDate);
      return response?.data;
    }
  });
};

export const useExportChartDataByEUI = (eui: string, startDate: string, endDate: string, timeZone: string) => {
  return useQuery({
    queryKey: [QueryKeys.EXPORT_CHART_DATA_BY_EUI, eui, startDate, endDate, timeZone],
    queryFn: async () => {
      const response = await ExportCSVChartDataByEUI(eui, startDate, endDate, timeZone);
      return response.data;
    },
    select: (blob: Blob) => window.URL.createObjectURL(blob),
    enabled: false
  });
};
