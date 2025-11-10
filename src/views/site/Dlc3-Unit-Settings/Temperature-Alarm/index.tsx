// MATERIAL - UI
import { FormHelperText, ListItemText, MenuItem } from '@mui/material';
import { OutlinedInput, Select } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { selectOptions } from 'types/common';
import { capitalizeFirstLetter } from 'utils/formatter';

interface OverRideFormProps {
  formik: any;
  errors: any;
}

const TemperatureAlarmForm = ({ formik, errors }: OverRideFormProps) => {
  const { values } = formik;

  return (
    <>
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Temperature Alert Settings
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Status</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="status"
              input={<OutlinedInput error={Boolean(errors.status)} id="status" />}
              value={values.status}
              onChange={(event) => {
                formik.setFieldValue('status', event.target.value);
              }}
              renderValue={(selected) => {
                if (!selected) {
                  return <Typography color="#9E9E9E">Select </Typography>;
                }

                const selectedType = selectOptions.filter((item) => item.label === selected);
                return (
                  <Typography variant="subtitle2">
                    {selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}{' '}
                  </Typography>
                );
              }}
            >
              {selectOptions.map((column) => (
                <MenuItem key={column.searchKey} value={column.label}>
                  <ListItemText primary={capitalizeFirstLetter(column.label)} />
                </MenuItem>
              ))}
            </Select>
            {errors.status && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.status}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>Cold Limit</InputLabel>
            <TextField
              type="number"
              id="coldLimit"
              name="coldLimit"
              placeholder="Cold Limit *"
              value={values?.coldLimit}
              onChange={formik.handleChange}
              error={Boolean(errors.coldLimit)}
              helperText={errors.coldLimit}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>Warm Limit</InputLabel>
            <TextField
              type="number"
              id="warmLimit"
              name="warmLimit"
              placeholder="Warm Limit *"
              value={values?.warmLimit}
              onChange={formik.handleChange}
              error={Boolean(errors.warmLimit)}
              helperText={errors.warmLimit}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Temperature Alert Delay</InputLabel>
            <TextField
              type="number"
              id="tempAlertDelay"
              name="tempAlertDelay"
              placeholder="Temperature Alert Delay *"
              value={values?.tempAlertDelay}
              onChange={formik.handleChange}
              error={Boolean(errors.tempAlertDelay)}
              helperText={errors.tempAlertDelay}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default TemperatureAlarmForm;
