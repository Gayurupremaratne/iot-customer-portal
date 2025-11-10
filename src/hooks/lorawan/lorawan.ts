import { UseQueryResult, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ChangeMode,
  GetDeviceSettings,
  SendDownLink,
  SetControlled,
  UpsertOccData,
  GetOccDataByEui,
  GetDeviceProfiles,
  GetSensorsHistory,
  GetConcatSensorsHistory,
  SetReportingIntervals,
  BulkUpsertOccData,
  ManualOverride,
  GetSensorById,
  GetLatestUplinks,
  SendRelayAssist,
  CreateGateway,
  GetGatewayById,
  DeleteGatewayById,
  GetGateways
} from 'api/lorawan/lorawan';
import { enqueueSnackbar } from 'notistack';
import { STALE_TIME } from 'types/common';
import { DeviceSettings, DownLinkParams } from 'types/device-control';
import { QueryKeys } from 'types/query-keys';
import { createActivityLog } from 'utils/createActivityLog';

export const useGetDeviceSettings = (id: string | undefined, enabled: boolean): UseQueryResult<DeviceSettings> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_SETTINGS],
    queryFn: async () => {
      const response = await GetDeviceSettings(id as string);
      return response.data;
    },
    enabled: enabled && id !== undefined,
    staleTime: 0
  });
};

export const useGetSensorById = (id: string | undefined, enabled: boolean): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.SENSOR_BY_ID],
    queryFn: async () => {
      const response = await GetSensorById(id as string);
      return response.data;
    },
    enabled: enabled && id !== undefined
  });
};

export const useSendRefreshDownLink = () => {
  return useMutation({
    mutationFn: async ({ params, payload }: { params: DownLinkParams; payload: object }) => {
      return SendDownLink(params, payload);
    },
    onSuccess() {
      enqueueSnackbar('Downlink sent', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to send dowlink';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useSendDownLink = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({
      user,
      params,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      params: DownLinkParams;
      payload: any;
      description: string;
    }) => {
      return { data: await SendDownLink(params, payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar(`Setting will be updated within ${Math.floor((STALE_TIME.threeminutes / 1000 / 60) % 60)} minutes`, {
        variant: 'success'
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update setting';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useSendRelayAssist = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: any;
      description: string;
    }) => {
      return { data: await SendRelayAssist(payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar(`Relay assist command acknowledged within ${Math.floor((STALE_TIME.threeminutes / 1000 / 60) % 60)} minutes`, {
        variant: 'success'
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to send relay assist';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useSetCentralized = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: any;
      description: string;
    }) => {
      return { data: await SetControlled(payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar(`Setting will be updated within ${Math.floor((STALE_TIME.threeminutes / 1000 / 60) % 60)} minutes`, {
        variant: 'success'
      });

      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE_SETTINGS] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update setting';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useChangeMode = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: any;
      description: string;
    }) => {
      return { data: await ChangeMode(payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar(`Setting will be updated within ${Math.floor((STALE_TIME.threeminutes / 1000 / 60) % 60)} minutes`, {
        variant: 'success'
      });

      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE_SETTINGS] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update setting';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useUpsertOccData = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({ user, payload, previous }: { user: { firstName?: string; lastName?: string }; payload: any; previous?: any }) => {
      return { data: await UpsertOccData(payload), context: { user, payload, previous } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, previous } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        prevData: previous ?? null,
        action: 'UPDATE',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Occupancy data updated successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update occupancy data';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useGetOccDataByEui = (eui: string): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_SETTINGS, eui],
    queryFn: async () => {
      return await GetOccDataByEui(eui);
    },
    enabled: !!eui && eui !== ''
  });
};

export const useGetDeviceProfiles = (): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_PROFILE],
    queryFn: async () => {
      return await GetDeviceProfiles();
    }
  });
};

export const useGetSensorsHistory = () => {
  return useMutation({
    mutationFn: async (payload: { eui: string; hostName: string; startDate: string; endDate: string }) => {
      return GetSensorsHistory(payload);
    },
    onSuccess: () => {
      enqueueSnackbar('Sensor history fetched successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to fetch sensor data';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useGetConcatSensorsHistory = () => {
  return useMutation({
    mutationFn: async (payload: { eui: string; startDate: string; endDate: string }) => {
      return GetConcatSensorsHistory(payload);
    },
    onSuccess: () => {
      console.info('Report data fetched');
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to fetch sensor data';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useSetReportingIntervals = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: any;
      description: string;
    }) => {
      return { data: await SetReportingIntervals(payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.[0]?.hostName,
        unitNumber: payload?.[0]?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }
      enqueueSnackbar('Reporting intervals updated successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update reporting intervals';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useBulkUpsertOccData = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({ user, payload, previous }: { user: { firstName?: string; lastName?: string }; payload: any; previous?: any }) => {
      return { data: await BulkUpsertOccData(payload), context: { user, payload, previous } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, previous } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        prevData: previous ?? null,
        action: 'UPDATE',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Occupancy data updated successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update occupancy data';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useManualOverride = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({ user, payload, previous }: { user: { firstName?: string; lastName?: string }; payload: any; previous: any }) => {
      return { data: await ManualOverride(payload), context: { user, payload, previous } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, previous } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        prevData: previous ?? null,
        action: 'UPDATE',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Occupancy data updated successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to update occupancy data';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useGetLatestUplinks = (
  hostname: string | undefined,
  eui: string | undefined,
  count: number = 10,
  enabled: boolean = false
): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.LATEST_UPLINKS, hostname, eui, count],
    queryFn: async () => {
      const response = await GetLatestUplinks(hostname as string, eui as string, count);
      return response.data;
    },
    enabled: enabled && Boolean(hostname) && Boolean(eui)
  });
};

export const useCreateGateway = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: any;
      description: string;
    }) => {
      return { data: await CreateGateway(payload), context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Gateway created successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to create gateway';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useGetGatewayById = (gatewayId: string | undefined, enabled: boolean = false): UseQueryResult<any> => {
  return useQuery({
    queryKey: ['GATEWAY_BY_ID', gatewayId],
    queryFn: async () => {
      const response = await GetGatewayById(gatewayId as string);
      return response.data;
    },
    enabled: enabled && Boolean(gatewayId)
  });
};

export const useDeleteGatewayById = (onLog: (log: any) => void) => {
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: { gatewayId: string; hostName?: string; unitNumber?: number };
      description: string;
    }) => {
      await DeleteGatewayById(payload.gatewayId);
      return { context: { user, payload, description } };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'DELETE',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber,
        description: description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Gateway deleted successfully', { variant: 'success' });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to delete gateway';
      enqueueSnackbar(errorMessage, { variant: 'error' });
    }
  });
};

export const useGetGateways = (query?: string, enabled: boolean = true): UseQueryResult<any> => {
  return useQuery({
    queryKey: ['GATEWAYS', query],
    queryFn: async () => {
      const response = await GetGateways(query);
      return response;
    },
    enabled: enabled
  });
};
