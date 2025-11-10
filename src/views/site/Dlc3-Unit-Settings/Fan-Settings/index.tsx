import { ListItemText, MenuItem, OutlinedInput, Select, SelectChangeEvent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { DropDownProps } from 'types/common';

interface FanSettingFormProps {
  errors: any;
  formik: any;
}

export const fanModeOptions: DropDownProps[] = [
  { value: 'on', label: 'On' },
  { value: 'auto', label: 'Auto' }
];

export const fanOperationModeOptions: DropDownProps[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'occupied_hours', label: 'Occupied Hours' },
  { value: 'recirculation', label: 'Recirculation' }
];

const FanSettingForm = ({ formik, errors }: FanSettingFormProps) => {
  const { values, setFieldValue } = formik;

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Fan Mode</InputLabel>

            <Select
              id="fanMode"
              value={values.fanMode}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="fanMode" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('fanMode', event.target.value)}
              renderValue={(selected) => {
                const selectedType = fanModeOptions.filter((item) => item.value === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {fanModeOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.value}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Fan Operation Mode</InputLabel>
            <Select
              id="fanOperationMode"
              value={values.fanOperationMode}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="fanOperationMode" />}
              onChange={(event: SelectChangeEvent<string>) => {
                setFieldValue('fanOperationMode', event.target.value);
              }}
              renderValue={(selected) => {
                const selectedType = fanOperationModeOptions.filter((item) => item.value === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {fanOperationModeOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.value}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        {values.fanOperationMode === 'recirculation' && (
          <>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel>Recirculation Minutes On</InputLabel>
                <TextField
                  id="recirculationMinutesOn"
                  type="number"
                  name="recirculationMinutesOn"
                  placeholder="Override Start"
                  value={values?.recirculationMinutesOn}
                  onChange={formik.handleChange}
                  error={Boolean(errors.recirculationMinutesOn)}
                  helperText={errors.recirculationMinutesOn}
                  fullWidth
                />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel>Refresh Period</InputLabel>
                <TextField
                  id="refreshPeriod"
                  type="number"
                  name="refreshPeriod"
                  placeholder="Refresh Period"
                  value={values?.refreshPeriod}
                  onChange={formik.handleChange}
                  error={Boolean(errors.refreshPeriod)}
                  helperText={errors.refreshPeriod}
                  fullWidth
                />
              </Stack>
            </Grid>
          </>
        )}
      </Grid>
    </>
  );
};

export default FanSettingForm;
