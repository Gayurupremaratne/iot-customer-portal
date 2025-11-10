import { ListItemText, MenuItem, OutlinedInput, Select, SelectChangeEvent, Typography, TextField, FormHelperText } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import { DropDownProps } from 'types/common';

interface UnitConfigFormProps {
  errors: any;
  formik: any;
}

export const dlcUnitTypeOptions: DropDownProps[] = [
  { value: 'package', label: 'Package' },
  { value: 'heat_pump_b', label: 'Heat Pump B' },
  { value: 'heat_pump_o', label: 'Heat Pump O' }
];
export const unitSetupTypeOptions: DropDownProps[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'centralized', label: 'Centralized' }
];

export const modeOptions: DropDownProps[] = [
  { value: 'stand_by', label: 'Stand By' },
  { value: 'fan_only', label: 'Fan Only' },
  { value: 'auto/cool', label: 'Auto' },
  { value: 'heat', label: 'Heat' },
  { value: 'cool', label: 'Cool' }
];

const UnitConfigForm = ({ formik, errors }: UnitConfigFormProps) => {
  const { values, setFieldValue } = formik;

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>DLC Unit Type</InputLabel>

            <Select
              id="dlcUnitType"
              value={values.dlcUnitType}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="dlcUnitType" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('dlcUnitType', event.target.value)}
              renderValue={(selected) => {
                const selectedType = dlcUnitTypeOptions.filter((item) => item.value === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {dlcUnitTypeOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.value}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        {/* TODO */}
        {/* <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Unit Setup Type</InputLabel>
            <Select
              id="unitSetupType"
              value={values.unitSetupType}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="unitSetupType" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('unitSetupType', event.target.value)}
              renderValue={(selected) => {
                const selectedType = unitSetupTypeOptions.filter((item) => item.value === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {unitSetupTypeOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.value}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid> */}
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Mode</InputLabel>
            <Select
              id="mode"
              value={values.mode}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="mode" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('mode', event.target.value)}
              renderValue={(selected) => {
                const selectedType = modeOptions.filter((item) => item.value === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {modeOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.value}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Aux Status</InputLabel>
            <Select
              id="aux_status"
              value={(values?.aux_status ?? false) ? 'true' : 'false'}
              input={<OutlinedInput error={Boolean(errors?.aux_status)} id="aux_status" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('aux_status', event.target.value === 'true')}
              renderValue={(selected) => <Typography variant="subtitle2">{selected === 'true' ? 'Enabled' : 'Disabled'}</Typography>}
            >
              <MenuItem value={'true'}>
                <ListItemText primary={'Enabled'} />
              </MenuItem>
              <MenuItem value={'false'}>
                <ListItemText primary={'Disabled'} />
              </MenuItem>
            </Select>
            {errors.status && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors?.aux_status}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Aux Delta</InputLabel>
            <TextField
              id="aux_delta"
              value={values.aux_delta ?? '2'}
              onChange={(event) => setFieldValue('aux_delta', event.target.value)}
              error={Boolean(errors?.aux_delta)}
              helperText={errors?.aux_delta}
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default UnitConfigForm;
