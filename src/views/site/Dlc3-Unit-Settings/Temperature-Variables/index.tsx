import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

export type TemperatureVariableData = {
  switchDelta: number;
  minimumSwitchTime: number;
  shortCyclingProtectionTime: number;
  fanDelay: number;
  hysterisis: number;
  highHeatLimit: number;
  coolLowLimit: number;
};

interface TemperatureVariableForm {
  errors: any;
  formik: any;
}

const TemperatureVariableForm = ({ formik, errors }: TemperatureVariableForm) => {
  const { values } = formik;

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Switch Delta</InputLabel>
            <TextField
              type="number"
              id="switchDelta"
              name="switchDelta"
              placeholder="Switch Delta *"
              value={values.switchDelta}
              onChange={formik.handleChange}
              error={Boolean(errors.switchDelta)}
              helperText={errors.switchDelta}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Minimum Switch Time (Mins)</InputLabel>
            <TextField
              type="number"
              id="minimumSwitchTime"
              name="minimumSwitchTime"
              placeholder="Minimum Switch Time *"
              value={values?.minimumSwitchTime}
              onChange={formik.handleChange}
              error={Boolean(errors.minimumSwitchTime)}
              helperText={errors.minimumSwitchTime}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Short Cycling Protection Time (Mins)</InputLabel>
            <TextField
              type="number"
              id="shortCyclingProtectionTime"
              name="shortCyclingProtectionTime"
              placeholder="Short Cycling Protection Time *"
              value={values?.shortCyclingProtectionTime}
              onChange={formik.handleChange}
              error={Boolean(errors.shortCyclingProtectionTime)}
              helperText={errors.shortCyclingProtectionTime}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Fan Delay</InputLabel>
            <TextField
              type="number"
              id="fanDelay"
              name="fanDelay"
              placeholder="Fan Delay *"
              value={values?.fanDelay}
              onChange={formik.handleChange}
              error={Boolean(errors.fanDelay)}
              helperText={errors.fanDelay}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Hysterisis</InputLabel>
            <TextField
              type="number"
              id="hysterisis"
              name="hysterisis"
              placeholder="Hysterisis *"
              value={values?.hysterisis}
              onChange={formik.handleChange}
              error={Boolean(errors.hysterisis)}
              helperText={errors.hysterisis}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>High Heat Limit</InputLabel>
            <TextField
              type="number"
              id="highHeatLimit"
              name="highHeatLimit"
              placeholder="High Heat Limit *"
              value={values?.highHeatLimit}
              onChange={formik.handleChange}
              error={Boolean(errors.highHeatLimit)}
              helperText={errors.highHeatLimit}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cool Low Limit</InputLabel>
            <TextField
              type="number"
              id="coolLowLimit"
              name="coolLowLimit"
              placeholder="Cool Low Limit *"
              value={values?.coolLowLimit}
              onChange={formik.handleChange}
              error={Boolean(errors.coolLowLimit)}
              helperText={errors.coolLowLimit}
              fullWidth
            />
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default TemperatureVariableForm;
