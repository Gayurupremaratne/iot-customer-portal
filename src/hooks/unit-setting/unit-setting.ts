import { useMutation } from '@tanstack/react-query';
import { UpdateUnitSetting } from 'api/unit-settings/unit';
import { UpdateUnitSettingPayload } from 'types/temperature';
import { enqueueSnackbar } from 'notistack';

export const useEditUnitSetting = () => {
  return useMutation({
    mutationFn: async ({ hostName, payload }: { hostName: string; payload: UpdateUnitSettingPayload }) => {
      return UpdateUnitSetting(hostName, payload);
    },
    onSuccess() {
      enqueueSnackbar('These settings will apply in a few minutes', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to update unit setting', { variant: 'error' });
    }
  });
};
