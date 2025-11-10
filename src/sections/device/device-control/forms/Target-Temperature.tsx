import { useRef, useState } from 'react';
import _ from 'lodash';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { MainCard } from '@components/MainCard';
import {
  FormHelperText,
  InputLabel,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  TextField,
  Typography
} from '@mui/material';

import { DownLinkParams, TemperatureModes } from 'types/device-control';
import { useSendDownLink } from 'hooks/lorawan/lorawan';
import { Device } from 'types/device';
import { DropDownProps } from 'types/common';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

const TargetTemperatureForm = ({ device }: { device: Device | undefined }) => {
  const { user } = useAuthStore();
  const [value, setValue] = useState<string>('');
  const [mode, setMode] = useState<string>('');
  const [modeError, setModeError] = useState(false);
  const [targetTempError, setTargetTempError] = useState(false);

  const previousPayloadRef = useRef<any | null>(null);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const SendDownlink = useSendDownLink(logActivityChange);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  const getTemperatureModeOptions = (): DropDownProps[] => {
    return Object.entries(TemperatureModes).map(([label, value]) => ({ label, value }));
  };

  const SendCommand = () => {
    setModeError(false);
    setTargetTempError(false);

    if (_.isEmpty(mode) && _.isEmpty(value)) {
      setTargetTempError(true);
      setModeError(true);
      return;
    } else if (_.isEmpty(mode)) {
      setModeError(true);
      return;
    }

    if (_.isEmpty(value) || isNaN(Number(value)) || Number(value) < 1) {
      setTargetTempError(true);
      return;
    }

    if (!user) {
      console.error('User is not authenticated');
      return;
    }

    const params: DownLinkParams = {
      devicEUi: device?.deviceEUI ?? '',
      applicationId: device?.applicationId as string,
      mode: 'tstat'
    };

    const payload = {
      hostName: device?.hostName,
      unitNumber: device?.unitNumber,
      command: 'targetTemp',
      temperature: value,
      tempMode: mode
    };

    previousPayloadRef.current = payload;

    SendDownlink.mutateAsync({ user, params, payload, description: `Set target temperature to ${value} ${mode}` }).then(() => {
      setValue('');
      setMode('');
      setTargetTempError(false);
      setModeError(false);
    });
  };

  const onCancel = () => {
    setValue('');
    setMode('');
    setModeError(false);
    setTargetTempError(false);
  };

  return (
    <MainCard>
      <InputLabel sx={{ paddingBottom: 2 }}>Target Temperature :</InputLabel>

      <Stack direction="row" alignContent="center" justifyContent="space-between" spacing={1}>
        <TextField
          sx={{ width: '48%' }}
          placeholder="Enter temperature"
          value={value}
          onChange={handleChange}
          error={targetTempError}
          helperText={targetTempError ? 'Please enter a number greater than 1' : ''}
        />
        <Stack sx={{ width: '48%' }}>
          <Select
            fullWidth
            displayEmpty
            id="type"
            input={<OutlinedInput error={modeError} id="type" />}
            onChange={(event: SelectChangeEvent<string>) => {
              setMode(event.target.value);
            }}
            renderValue={(selected) => {
              selected = mode as string;
              if (!selected) {
                return <Typography color="#9E9E9E">Select mode</Typography>;
              }

              const selectedType = getTemperatureModeOptions().filter((item) => item.value === mode);
              return <Typography>{selectedType.length > 0 ? selectedType[0].label : undefined}</Typography>;
            }}
          >
            {getTemperatureModeOptions().map((option: DropDownProps) => (
              <MenuItem key={option.value} value={option.value}>
                <ListItemText primary={option.label} />
              </MenuItem>
            ))}
          </Select>

          {modeError && (
            <FormHelperText error sx={{ pl: 1 }}>
              Please select mode
            </FormHelperText>
          )}
        </Stack>
      </Stack>

      <Stack direction="row" justifyContent="flex-end" alignItems="center" spacing={2} mt={5}>
        <Button variant="outlined" color="secondary" size="small" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="contained" size="small" onClick={() => SendCommand()} disabled={!device?.applicationId}>
          Save
        </Button>
      </Stack>
    </MainCard>
  );
};

export default TargetTemperatureForm;
