import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UpdateDlc3UnitSettings } from 'api/dlc3/dlc';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { QueryKeys } from 'types/query-keys';
import { Dlc3GlobalSettings } from 'types/site';
import { createActivityLog } from 'utils/createActivityLog';

export const useUpdateDlc3Settings = (onLog: (log: any) => void) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      payload,
      previous,
      description
    }: {
      user: { firstName?: string; lastName?: string };
      payload: { id: string; hostName: string; data: Dlc3GlobalSettings; unitNumber?: number };
      previous?: any;
      description?: string;
    }) => {
      return {
        data: await UpdateDlc3UnitSettings(payload),
        context: { user, payload, previous, description }
      };
    },
    onSuccess: (_res, variables) => {
      const { user, payload, previous, description } = variables;

      const log = createActivityLog({
        user,
        currentData: payload.data,
        prevData: previous ?? null,
        action: 'UPDATE',
        hostName: payload?.hostName,
        unitNumber: payload?.unitNumber ?? (payload as any)?.unitId,
        description
      });

      if (log) {
        onLog(log);
      }

      enqueueSnackbar('Device Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.DEVICE_BY_ID] });
    },
    onError: (error: any) => {
      if (error?.response?.data?.data?.statusCode === HttpStatusCode.BadRequest && error?.response?.data?.data?.message?.message) {
        enqueueSnackbar(`${error?.response?.data?.data?.message?.message}`, { variant: 'error' });
        return;
      }
      enqueueSnackbar('Failed to update device', { variant: 'error' });
    }
  });
};
