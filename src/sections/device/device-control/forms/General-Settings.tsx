import { useRef, useState } from 'react';
import _ from 'lodash';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { InputLabel, TextField } from '@mui/material';

import { useSendDownLink } from 'hooks/lorawan/lorawan';
import { Device } from 'types/device';
import { DownLinkParams } from 'types/device-control';
import { MainCard } from '@components/MainCard';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

const GeneralSettings = ({ device }: { device: Device | undefined }) => {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const { user } = useAuthStore();
  const previousPayloadRef = useRef<any | null>(null);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const SendDownlink = useSendDownLink(logActivityChange);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    setValue(newValue);
    if (!_.isEmpty(newValue)) {
      if (isNaN(Number(newValue)) || Number(newValue) < 1 || Number(newValue) > 10) {
        setError(true);
      } else {
        setError(false);
      }
    } else {
      setError(false);
    }
  };

  const SendCommand = (command: string) => {
    if (!user) {
      console.error('User not found');
      return;
    }

    if (command === 'reportingInterval' && error) {
      return;
    }

    if (_.isEmpty(value)) {
      setError(true);
      return;
    }

    const params: DownLinkParams = {
      devicEUi: device?.deviceEUI ?? '',
      applicationId: device?.applicationId as string,
      mode: 'basic'
    };

    const payload = {
      hostName: device?.hostName,
      unitNumber: device?.unitNumber,
      command,
      timeInMins: Number(value)
    };

    previousPayloadRef.current = payload;

    SendDownlink.mutateAsync({ user, params, payload, description: `Set reporting interval to ${value} minutes` }).then(() => {
      setValue('');
      setError(false);
    });
  };

  const onCancel = () => {
    setValue('');
    setError(false);
  };

  return (
    <MainCard>
      <InputLabel sx={{ paddingBottom: 2 }}>Reporting Interval :</InputLabel>

      <Stack direction="row" alignContent="center" justifyContent="center">
        <TextField
          fullWidth
          placeholder="Enter time in minutes"
          value={value}
          onChange={handleChange}
          error={error}
          helperText={error ? 'Please enter a number between 1 and 10' : ''}
        />
      </Stack>

      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={2} mt={5}>
        <Button variant="outlined" color="secondary" size="small" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="contained" size="small" onClick={() => SendCommand('reportingInterval')} disabled={!device?.applicationId}>
          Save
        </Button>
      </Stack>
    </MainCard>
  );
};

export default GeneralSettings;
