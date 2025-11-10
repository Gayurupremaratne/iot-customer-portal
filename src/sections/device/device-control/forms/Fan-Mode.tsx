import { useRef, useState } from 'react';
import _ from 'lodash';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import { InputLabel, SelectChangeEvent, OutlinedInput, Select, MenuItem, FormHelperText } from '@mui/material';

import { MainCard } from '@components/MainCard';
import { DownLinkParams, FanModes } from 'types/device-control';
import { DropDownProps } from 'types/common';
import { Device } from 'types/device';
import { useSendDownLink } from 'hooks/lorawan/lorawan';
import { useAuthStore } from 'store/auth';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';

const FanModeForm = ({ device }: { device: Device | undefined }) => {
  const [command, setCommand] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const { user } = useAuthStore();

  const previousPayloadRef = useRef<any | null>(null);
  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const SendDownlink = useSendDownLink(logActivityChange);

  const getFanModeOptions = (): DropDownProps[] => {
    return Object.entries(FanModes).map(([label, value]) => ({
      label,
      value
    }));
  };

  const SendCommand = () => {
    if (_.isEmpty(command)) {
      setError(true);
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
      command: 'fanMode',
      fanMode: command
    };

    previousPayloadRef.current = payload;

    SendDownlink.mutateAsync({ user, params, payload, description: `Set fan mode to ${command}` }).then(() => {
      setCommand('');
      setError(false);
    });
  };

  const onCancel = () => {
    setCommand('');
    setError(false);
  };

  return (
    <MainCard>
      <InputLabel sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', paddingBottom: 2 }}>Fan Mode:</InputLabel>

      <Stack direction={'column'}>
        <Select
          displayEmpty
          fullWidth
          id="type"
          input={<OutlinedInput error={error} id="type" />}
          onChange={(event: SelectChangeEvent<string>) => {
            setCommand(event.target.value);
          }}
          renderValue={(selected) => {
            selected = command as string;
            if (!selected) {
              return <Typography color="#9E9E9E">Select mode</Typography>;
            }

            const selectedType = getFanModeOptions().filter((item) => item.value === command);
            return <Typography>{selectedType.length > 0 ? selectedType[0].label : undefined} </Typography>;
          }}
        >
          {getFanModeOptions().map((option: DropDownProps) => (
            <MenuItem key={option.value} value={option.value}>
              <ListItemText primary={option.label} />
            </MenuItem>
          ))}
        </Select>

        {error && (
          <FormHelperText error sx={{ pl: 1 }}>
            Please select mode
          </FormHelperText>
        )}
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

export default FanModeForm;
