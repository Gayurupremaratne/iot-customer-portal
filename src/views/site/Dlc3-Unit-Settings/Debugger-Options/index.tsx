import { ListItemText, MenuItem, OutlinedInput, Select, SelectChangeEvent, Typography, Grid, InputLabel, Stack } from '@mui/material';

interface DebuggerOptionsFormProps {
  errors: any;
  formik: any;
}

const relayStatusOptions = [
  { value: 'STAND_BY', label: 'Stand By' },
  { value: 'FAN_ON', label: 'Fan On' },
  { value: 'COOL1', label: 'Cool 1' },
  { value: 'COOL2', label: 'Cool 2' },
  { value: 'HEAT1', label: 'Heat 1' },
  { value: 'HEAT2', label: 'Heat 2' },
  { value: 'HEAT1_AUX', label: 'Heat 1 AUX' },
  { value: 'HEAT2_AUX', label: 'Heat 2 AUX' }
];

const yesNoOptions = [
  { value: 'Yes', label: 'Yes' },
  { value: 'No', label: 'No' }
];

const DebuggerOptionsForm = ({ formik, errors }: DebuggerOptionsFormProps) => {
  const { values, setFieldValue } = formik;

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Service Option Mode</InputLabel>
            <Select
              id="debuggerMode"
              value={values.debuggerMode}
              input={<OutlinedInput error={Boolean(errors.debuggerMode)} id="debuggerMode" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('debuggerMode', event.target.value)}
              renderValue={(selected) => <Typography variant="subtitle2">{selected}</Typography>}
            >
              {yesNoOptions.map((opt, idx) => (
                <MenuItem key={idx} value={opt.value}>
                  <ListItemText primary={opt.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Service Option Relay Status</InputLabel>
            <Select
              id="debuggerRelayStatus"
              value={values.debuggerRelayStatus}
              input={<OutlinedInput error={Boolean(errors.debuggerRelayStatus)} id="debuggerRelayStatus" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('debuggerRelayStatus', event.target.value)}
              renderValue={(selected) => {
                const selectedType = relayStatusOptions.filter((item) => item.value === selected.toString());
                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {relayStatusOptions.map((opt, idx) => (
                <MenuItem key={idx} value={opt.value}>
                  <ListItemText primary={opt.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default DebuggerOptionsForm;
