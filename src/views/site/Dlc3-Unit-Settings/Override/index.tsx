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

const OverrideForm = ({ formik, errors }: OverRideFormProps) => {
  const { values } = formik;

  return (
    <>
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Override
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Override Status</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="overRideStatus"
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="overRideStatus" />}
              value={values.overRideStatus}
              onChange={(event) => {
                formik.setFieldValue('overRideStatus', event.target.value);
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
            {errors.overRideStatus && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.overRideStatus}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Override Temperature</InputLabel>
            <TextField
              type="number"
              id="overRideTemperatureValue"
              name="overRideTemperatureValue"
              placeholder="Override Temperature *"
              value={values?.overRideTemperatureValue}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('overRideTemperatureValue', newValue);
              }}
              error={Boolean(errors.overRideTemperatureValue)}
              helperText={errors.overRideTemperatureValue}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>Override Start</InputLabel>
            <TextField
              type="time"
              id="overRideStart"
              name="overRideStart"
              placeholder="Override Start"
              value={values?.overRideStart}
              onChange={formik.handleChange}
              error={Boolean(errors.overRideStart)}
              helperText={errors.overRideStart}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>Override End</InputLabel>
            <TextField
              type="time"
              id="overRideEnd"
              name="overRideEnd"
              placeholder="Override End"
              value={values?.overRideEnd}
              onChange={formik.handleChange}
              error={Boolean(errors.overRideEnd)}
              helperText={errors.overRideEnd}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default OverrideForm;
