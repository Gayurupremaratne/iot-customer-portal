import { ListItemText, MenuItem, OutlinedInput, Select, SelectChangeEvent } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DropDownProps, selectOptions } from 'types/common';

export type TemperatureSettingData = {
  occupiedLow: number;
  occupiedHigh: number;
  occupiedIdeal: number;
  unOccupiedIdeal: number;
  unOccupiedHigh: number;
  precoolTime: number;
  precoolPeakTime: number;
  occupiedIdealWarm: number;
  unOccupiedIdealWarm: number;
  preheatTimeWarm: number;
  optimalPrecoolStart: boolean;
  precoolPeakStart: boolean;
  optimalPreheatStartWarm: boolean;
};

interface TemperatureSettingFormProps {
  errors: any;
  formik: any;
}

const TemperatureSettingForm = ({ formik, errors }: TemperatureSettingFormProps) => {
  const { values, setFieldValue } = formik;

  return (
    <>
      <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>
        Cool
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Occupied Low</InputLabel>
            <TextField
              type="number"
              id="occupiedLow"
              name="occupiedLow"
              placeholder="Occupied Low *"
              value={values.occupiedLow}
              onChange={formik.handleChange}
              error={Boolean(errors.occupiedLow)}
              helperText={errors.occupiedLow}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Occupied Ideal</InputLabel>
            <TextField
              type="number"
              id="occupiedIdeal"
              name="occupiedIdeal"
              placeholder="Occupied Ideal *"
              value={values?.occupiedIdeal}
              onChange={formik.handleChange}
              error={Boolean(errors.occupiedIdeal)}
              helperText={errors.occupiedIdeal}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Occupied High</InputLabel>
            <TextField
              type="number"
              id="occupiedHigh"
              name="occupiedHigh"
              placeholder="Occupied High *"
              value={values?.occupiedHigh}
              onChange={formik.handleChange}
              error={Boolean(errors.occupiedHigh)}
              helperText={errors.occupiedHigh}
              fullWidth
            />
          </Stack>
        </Grid>

        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Unoccupied Ideal</InputLabel>

            <TextField
              type="number"
              id="unOccupiedIdeal"
              name="unOccupiedIdeal"
              placeholder="Unoccupied Ideal *"
              value={values?.unOccupiedIdeal}
              onChange={formik.handleChange}
              error={Boolean(errors.unOccupiedIdeal)}
              helperText={errors.unOccupiedIdeal}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Unoccupied High</InputLabel>

            <TextField
              type="number"
              id="unOccupiedHigh"
              name="unOccupiedHigh"
              placeholder="Unoccupied High *"
              value={values?.unOccupiedHigh}
              onChange={formik.handleChange}
              error={Boolean(errors.unOccupiedHigh)}
              helperText={errors.unOccupiedHigh}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Optimal Precool Start</InputLabel>
            <Select
              id="optimalPrecoolStart"
              value={values.optimalPrecoolStart}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="optimalPrecoolStart" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('optimalPrecoolStart', event.target.value)}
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
            <InputLabel>Precool Peak Start</InputLabel>
            <Select
              id="precoolPeakStart"
              value={values.precoolPeakStart}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="precoolPeakStart" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('precoolPeakStart', event.target.value)}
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
            <InputLabel>Precool Time (Mins)</InputLabel>

            <TextField
              type="number"
              id="precoolTime"
              name="precoolTime"
              placeholder="Precool Time *"
              value={values?.precoolTime}
              onChange={formik.handleChange}
              error={Boolean(errors.precoolTime)}
              helperText={errors.precoolTime}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Precool Peak Time (Mins)</InputLabel>

            <TextField
              type="number"
              id="precoolPeakTime"
              name="precoolPeakTime"
              placeholder="Precool Peak Time *"
              value={values?.precoolPeakTime}
              onChange={formik.handleChange}
              error={Boolean(errors.precoolPeakTime)}
              helperText={errors.precoolPeakTime}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
      <Typography variant="h5" gutterBottom sx={{ mb: 2, mt: 2 }}>
        Warm
      </Typography>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Occupied Ideal</InputLabel>
            <TextField
              type="number"
              id="occupiedIdealWarm"
              name="occupiedIdealWarm"
              placeholder="Occupied Ideal *"
              value={values.occupiedIdealWarm}
              onChange={formik.handleChange}
              error={Boolean(errors.occupiedIdealWarm)}
              helperText={errors.occupiedIdealWarm}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Unoccupied Ideal</InputLabel>
            <TextField
              type="number"
              id="unOccupiedIdealWarm"
              name="unOccupiedIdealWarm"
              placeholder="Unoccupied Ideal *"
              value={values.unOccupiedIdealWarm}
              onChange={formik.handleChange}
              error={Boolean(errors.unOccupiedIdealWarm)}
              helperText={errors.unOccupiedIdealWarm}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Optimal Preheat Start</InputLabel>
            <Select
              id="optimalPreheatStartWarm"
              value={values.optimalPreheatStartWarm}
              input={<OutlinedInput error={Boolean(errors.overRideStatus)} id="optimalPreheatStartWarm" />}
              onChange={(event: SelectChangeEvent<string>) => setFieldValue('optimalPreheatStartWarm', event.target.value)}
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
            <InputLabel>Preheat Time (Mins)</InputLabel>
            <TextField
              type="number"
              id="preheatTimeWarm"
              name="preheatTimeWarm"
              placeholder="Preheat Time *"
              value={values.preheatTimeWarm}
              onChange={formik.handleChange}
              error={Boolean(errors.preheatTimeWarm)}
              helperText={errors.preheatTimeWarm}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default TemperatureSettingForm;
