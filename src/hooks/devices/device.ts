import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import {
  CreateDevice,
  CreateDeviceMapping,
  DeleteDevice,
  EditDevice,
  GetDevice,
  GetDeviceAttributes,
  GetDeviceMappings,
  GetDevices,
  GetDeviceTypes
} from 'api/devices/device';
import { PaginatedResponse } from 'types/common';
import { Attributes, Device, DeviceMappings, DeviceType, QueryParams } from 'types/device';
import { QueryKeys } from 'types/query-keys';
import { enqueueSnackbar } from 'notistack';
import { createActivityLog } from 'utils/createActivityLog';

export const useGetDevices = (params: QueryParams): UseQueryResult<PaginatedResponse<Device>> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE],
    queryFn: async () => {
      const response = await GetDevices(params);
      return response;
    }
  });
};

export const useGetFilteredDevices = (params: QueryParams): UseQueryResult<PaginatedResponse<Device>> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE, params],
    queryFn: async () => {
      const { queryKey: _queryKey, ...filteredParams } = params as any;
      const response = await GetDevices(filteredParams);
      return response;
    }
  });
};

export const useGetDevice = (id: string, enabled: boolean, refetchOnWindowFocus: boolean): UseQueryResult<Device> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_BY_ID],
    enabled: enabled,
    queryFn: async () => {
      const response = await GetDevice(id);
      return response.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: refetchOnWindowFocus
  });
};

export const useGetDeviceTypes = (): UseQueryResult<DeviceType[]> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_TYPE],
    queryFn: async () => {
      const response = await GetDeviceTypes();
      return response.data;
    }
  });
};

export const useGetDeviceMappings = (deviceEUI: string): UseQueryResult<DeviceMappings[]> => {
  return useQuery({
    queryKey: [QueryKeys.DEVICE_MAPPINGS],
    queryFn: async () => {
      const response = await GetDeviceMappings(deviceEUI);
      return response.data;
    }
  });
};

export const useGetDeviceAttributes = (): UseQueryResult<Attributes[]> => {
  return useQuery({
    queryKey: [QueryKeys.ATTRIBUTES],
    queryFn: async () => {
      const response = await GetDeviceAttributes();
      return response.data;
    }
  });
};

export const useDeleteDevice = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      id,
      hostname,
      monitoringEnvironment,
      description,
      unitNumber
    }: {
      user: { firstName?: string; lastName?: string };
      id: string;
      hostname: string;
      monitoringEnvironment: string;
      description: string;
      unitNumber?: number | null;
    }) => {
      return { data: await DeleteDevice(id, hostname, monitoringEnvironment), context: { user, description, unitNumber } };
    },
    onSuccess(_res, variables) {
      const { user, id, hostname, monitoringEnvironment, description, unitNumber } = variables;
      const log = createActivityLog({
        user,
        currentData: { id, hostname, monitoringEnvironment },
        action: 'DELETE',
        hostName: hostname,
        description: description,
        unitNumber: unitNumber ?? null
      });
      if (log) {
        onLog(log);
      }
      enqueueSnackbar('Device deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete device', { variant: 'error' });
    }
  });
};

export const useCreateDevice = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: Device;
      description?: string;
    }) => {
      return { data: await CreateDevice(payload), context: { user, payload, description } };
    },
    onSuccess(_res, variables) {
      const { user, payload, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: payload?.hostName,
        description: description,
        unitNumber: payload?.unitNumber
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Device Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE] });
    },
    onError: () => {
      enqueueSnackbar('Failed to create device', { variant: 'error' });
    }
  });
};

export const useCreateDeviceMapping = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      description,
      hostname
    }: {
      user: { firstName?: string; lastName?: string };
      payload: DeviceMappings;
      description: string;
      hostname: string;
    }) => {
      return { data: await CreateDeviceMapping(payload), context: { user, payload, description, hostname } };
    },
    onSuccess(_res, variables) {
      const { user, payload, description, hostname } = variables;
      const log = createActivityLog({
        user,
        currentData: payload,
        action: 'COMMAND',
        hostName: hostname,
        description: description
      });
      if (log) {
        onLog(log);
      }
      enqueueSnackbar('Device Assigned', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE_MAPPINGS] });
    },
    onError: () => {
      enqueueSnackbar('Failed to assign device', { variant: 'error' });
    }
  });
};

export const useEditDevice = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      id,
      payload,
      hostname,
      previous,
      deviceTypeLabel,
      attributeLabels
    }: {
      id: string;
      hostname: string;
      user: { firstName?: string; lastName?: string };
      payload: Device;
      previous: any;
      deviceTypeLabel?: string;
      attributeLabels?: string[];
    }) => {
      return {
        data: await EditDevice(id, payload, hostname),
        context: { user, payload, previous, deviceTypeLabel, attributeLabels }
      };
    },
    onSuccess(_res, variables) {
      const { user, payload, previous, hostname, deviceTypeLabel, attributeLabels } = variables;

      const sanitizedPrevious = { ...previous };
      const sanitizedPayload = { ...payload };

      if (previous?.attributes && Array.isArray(previous.attributes)) {
        sanitizedPrevious.attributeObjects = previous.attributes;

        sanitizedPrevious.attributeIds = previous.attributes.map((attr: any) => attr.attributeId);
      }

      if (previous?.deviceTypes && Array.isArray(previous.deviceTypes)) {
        sanitizedPrevious.deviceTypeObjects = previous.deviceTypes;
        sanitizedPrevious.deviceTypeId = previous.deviceTypes.map((dt: any) => dt.deviceTypeId);
      }

      if (sanitizedPrevious.tags === undefined) {
        sanitizedPrevious.tags = [];
      }

      if (sanitizedPayload.tags === undefined) {
        sanitizedPayload.tags = [];
      }

      if (Array.isArray(sanitizedPrevious.tags)) {
        (sanitizedPrevious as any).tagValues = sanitizedPrevious.tags.map((tag: any) => {
          if (typeof tag === 'object' && tag !== null && tag.tag) {
            return tag.tag;
          }
          return tag;
        });
      }

      if (Array.isArray(sanitizedPayload.tags)) {
        (sanitizedPayload as any).tagValues = sanitizedPayload.tags.map((tag: any) => {
          if (typeof tag === 'object' && tag !== null && tag.tag) {
            return tag.tag;
          }
          return tag;
        });
      }

      if (deviceTypeLabel) {
        (sanitizedPayload as any).deviceTypeName = deviceTypeLabel;
      } else if (payload.deviceTypeId && previous?.deviceTypes) {
        const deviceType = previous.deviceTypes.find(
          (dt: any) => dt.deviceTypeId === payload.deviceTypeId || dt.id === payload.deviceTypeId
        );
        if (deviceType?.name) {
          (sanitizedPayload as any).deviceTypeName = deviceType.name;
        }
      }

      if (attributeLabels && attributeLabels.length > 0) {
        (sanitizedPayload as any).attributeNames = attributeLabels;

        (sanitizedPayload as any).attributeObjects = attributeLabels.map((name, index) => ({
          name,
          id: Array.isArray(payload.attributeIds) ? payload.attributeIds[index] : null
        }));
      } else if (payload.attributeIds && Array.isArray(payload.attributeIds) && previous?.attributes) {
        (sanitizedPayload as any).attributeNames = payload.attributeIds.map((id: string) => {
          const attribute = previous.attributes.find((attr: any) => attr.attributeId === id || attr.id === id);
          return attribute?.name || id;
        });
      }

      const log = createActivityLog({
        user,
        currentData: sanitizedPayload,
        prevData: sanitizedPrevious ?? null,
        action: 'UPDATE',
        hostName: hostname,
        unitNumber: payload?.unitNumber
      });

      if (log) {
        onLog(log);
      }
      enqueueSnackbar('Device Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE] });
    },
    onError: () => {
      enqueueSnackbar('Failed to update device', { variant: 'error' });
    }
  });
};
