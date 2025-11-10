import { ListItemText, MenuItem, OutlinedInput, Select, SelectChangeEvent, Typography } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { DropDownProps, selectOptions } from 'types/common';

export type SupplySensorSettingData = {
  enabled: boolean;
  cutOffCool: number;
  cutOffHeat: number;
  cutInCool: number;
  cutInHeat: number;
};

interface SupplySensorSettingFormProps {
  errors: any;
  formik: any;
}

const SupplySensorSettingForm = ({ formik, errors }: SupplySensorSettingFormProps) => {
  const { values, setFieldValue } = formik;

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Enabled</InputLabel>
            <Select
              id="supplySensorEnabled"
              value={values.supplySensorEnabled}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="supplySensorEnabled" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('supplySensorEnabled', event.target.value)}
              renderValue={(selected) => {
                const selectedType = selectOptions.filter((item) => item.label === selected.toString());

                return <Typography variant="subtitle2">{selectedType[0]?.label}</Typography>;
              }}
            >
              {selectOptions.map((column: DropDownProps, index: number) => (
                <MenuItem key={index} value={column.label}>
                  <ListItemText primary={column?.label} />
                </MenuItem>
              ))}
            </Select>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cut Off Cool</InputLabel>
            <TextField
              type="number"
              id="cutOffCool"
              name="cutOffCool"
              placeholder="Cut Off Cool *"
              value={values.cutOffCool}
              onChange={formik.handleChange}
              error={Boolean(errors.cutOffCool)}
              helperText={errors.cutOffCool}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cut Off Heat</InputLabel>
            <TextField
              type="number"
              id="cutOffHeat"
              name="cutOffHeat"
              placeholder="Override Start"
              value={values.cutOffHeat}
              onChange={formik.handleChange}
              error={Boolean(errors.cutOffHeat)}
              helperText={errors.cutOffHeat}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cut In Cool</InputLabel>
            <TextField
              type="number"
              id="cutInCool"
              name="cutInCool"
              placeholder="Override End"
              value={values.cutInCool}
              onChange={formik.handleChange}
              error={Boolean(errors.cutInCool)}
              helperText={errors.cutInCool}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cut In heat</InputLabel>
            <TextField
              type="number"
              id="cutInHeat"
              name="cutInHeat"
              placeholder="Override End"
              value={values.cutInHeat}
              onChange={formik.handleChange}
              error={Boolean(errors.cutInHeat)}
              helperText={errors.cutInHeat}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default SupplySensorSettingForm;
