import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { GetBatteryDevices, GetBatteryDevicesAnalytics } from 'api/battery-devices/battery-devices';
import { PaginatedResponse } from 'types/common';
import { BatteryDeviceAnalytics, BatteryDevice, QueryParams } from 'types/device';
import { QueryKeys } from 'types/query-keys';

export const useGetBatteryDevices = (params: QueryParams): UseQueryResult<PaginatedResponse<BatteryDevice>> => {
  return useQuery({
    queryKey: [QueryKeys.BATTERY_DEVICES],
    queryFn: async () => {
      const response = await GetBatteryDevices(params);
      return response;
    }
  });
};

export const useGetBatteryDevicesAnalytics = (): UseQueryResult<BatteryDeviceAnalytics> => {
  return useQuery({
    queryKey: [QueryKeys.BATTERY_DEVICES_ANALYTICS],
    queryFn: async () => {
      const response = await GetBatteryDevicesAnalytics();
      return response;
    }
  });
};
