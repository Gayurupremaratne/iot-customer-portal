// MATERIAL - UI
import { InputAdornment, ListItemText, MenuItem } from '@mui/material';
import { FormHelperText } from '@mui/material';
import { OutlinedInput, Select } from '@mui/material';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import { selectOptions } from 'types/common';
import { capitalizeFirstLetter } from 'utils/formatter';

interface PowerSettingsFormProps {
  formik: any;
  errors: any;
}

const PowerSettingsForm = ({ formik, errors }: PowerSettingsFormProps) => {
  const { values } = formik;

  const heatTypeOptions = [
    { value: 'electric', label: 'electric', searchKey: 1 },
    { value: 'gas', label: 'gas', searchKey: 2 }
  ];

  const phaseOptions = [
    { value: '1', label: '1', searchKey: 1 },
    { value: ' 2', label: '2', searchKey: 2 },
    { value: '3', label: '3', searchKey: 3 }
  ];

  const IsComputePowerEnabled = (): boolean => {
    return values.computePower === 'Yes';
  };

  const calculateKwCompressor = () => {
    const { computePower, phase, volts, comp1Amp, comp2Amp, comp3Amp } = values;
    if (computePower === 'Yes') {
      const multiplier = Number(phase) === 3 ? 1.73 : Number(phase);

      const comp1Kw = parseFloat(((volts * comp1Amp * multiplier) / 1000).toFixed(2));
      const comp2Kw = parseFloat(((volts * comp2Amp * multiplier) / 1000).toFixed(2));
      const comp3Kw = parseFloat(((volts * comp3Amp * multiplier) / 1000).toFixed(2));

      formik.setFieldValue('comp1Kw', comp1Kw);
      formik.setFieldValue('comp2Kw', comp2Kw);
      formik.setFieldValue('comp3Kw', comp3Kw);
    }
  };

  useEffect(() => {
    calculateKwCompressor();
  }, [values.computePower, values.phase, values.volts, values.comp1Amp, values.comp2Amp, values.comp3Amp]);

  return (
    <>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h5" sx={{ mt: 2 }}>
            Cooling Power Information
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Cooling multi stage capable</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="coolingMultiStageCapable"
              input={<OutlinedInput error={Boolean(errors.type)} id="coolingMultiStageCapable" />}
              value={values.coolingMultiStageCapable}
              onChange={(event) => {
                formik.setFieldValue('coolingMultiStageCapable', event.target.value);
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
            {errors.coolingMultiStageCapable && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.coolingMultiStageCapable}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Decompression time</InputLabel>
            <TextField
              id="decompressionTime"
              name="decompressionTime"
              placeholder="Decompression time *"
              value={values?.decompressionTime}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('decompressionTime', newValue);
              }}
              error={Boolean(errors.decompressionTime)}
              helperText={errors.decompressionTime}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Compute power</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="computePower"
              input={<OutlinedInput error={Boolean(errors.type)} id="computePower" />}
              value={values.computePower}
              onChange={(event) => {
                formik.setFieldValue('computePower', event.target.value);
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
            {errors.computePower && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.computePower}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Volts</InputLabel>
            <TextField
              type="number"
              id="volts"
              name="volts"
              placeholder="Volts *"
              value={values?.volts}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('volts', newValue);
              }}
              error={Boolean(errors.volts)}
              helperText={errors.volts}
              fullWidth
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Phase</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="phase"
              input={<OutlinedInput error={Boolean(errors.phase)} id="phase" />}
              value={values.phase}
              onChange={(event) => {
                formik.setFieldValue('phase', event.target.value);
              }}
              renderValue={(selected) => {
                if (!selected) {
                  return <Typography color="#9E9E9E">Select </Typography>;
                }

                const selectedType = phaseOptions.filter((item) => item.label === selected);
                return <Typography variant="subtitle2">{selectedType.length > 0 ? selectedType[0].label : undefined} </Typography>;
              }}
            >
              {phaseOptions.map((column) => (
                <MenuItem key={column.searchKey} value={column.label}>
                  <ListItemText primary={column.label} />
                </MenuItem>
              ))}
            </Select>
            {errors.phase && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.phase}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Stack spacing={2}>
            <InputLabel>Compressor 1</InputLabel>
            <TextField
              id="comp1Amp"
              type="number"
              name="comp1Amp"
              placeholder="Comp1 Amp"
              value={values?.comp1Amp}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('comp1Amp', newValue);
              }}
              error={Boolean(errors.comp1Amp)}
              helperText={errors.comp1Amp}
              disabled={!IsComputePowerEnabled()}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <span style={{ color: '#888', fontSize: '0.875rem' }}>AMP</span>
                  </InputAdornment>
                )
              }}
            />

            <TextField
              id="comp1Kw"
              type="number"
              name="comp1Kw"
              placeholder="Comp1 kw"
              value={values?.comp1Kw}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('comp1Kw', newValue);
              }}
              error={Boolean(errors.comp1Kw)}
              helperText={errors.comp1Kw}
              disabled={IsComputePowerEnabled()}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <span style={{ color: '#888', fontSize: '0.875rem' }}>KW</span>
                  </InputAdornment>
                )
              }}
            />
          </Stack>
        </Grid>
        {values.coolingMultiStageCapable === 'Yes' && (
          <Grid item xs={12} sm={4}>
            <Stack spacing={2}>
              <InputLabel>Compressor 2</InputLabel>
              <TextField
                id="comp2Amp"
                type="number"
                name="comp2Amp"
                placeholder="comp2 Amp"
                value={values?.comp2Amp}
                onChange={(e) => {
                  const newValue = e.target.value === '' ? null : e.target.value;
                  formik.setFieldValue('comp2Amp', newValue);
                }}
                error={Boolean(errors.comp2Amp)}
                helperText={errors.comp2Amp}
                disabled={!IsComputePowerEnabled()}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <span style={{ color: '#888', fontSize: '0.875rem' }}>AMP</span>
                    </InputAdornment>
                  )
                }}
              />
              <TextField
                id="comp2Kw"
                type="number"
                name="comp2Kw"
                placeholder="Comp2 kw"
                value={values?.comp2Kw}
                onChange={(e) => {
                  const newValue = e.target.value === '' ? null : e.target.value;
                  formik.setFieldValue('comp2Kw', newValue);
                }}
                error={Boolean(errors.comp2Kw)}
                helperText={errors.comp2Kw}
                disabled={IsComputePowerEnabled()}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <span style={{ color: '#888', fontSize: '0.875rem' }}>KW</span>
                    </InputAdornment>
                  )
                }}
              />
            </Stack>
          </Grid>
        )}
        <Grid item xs={12} sm={4}>
          <Stack spacing={2}>
            <InputLabel>Evap Fan</InputLabel>
            <TextField
              id="comp3Amp"
              type="number"
              name="comp3Amp"
              placeholder="Comp3 Amp"
              value={values?.comp3Amp}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('comp3Amp', newValue);
              }}
              error={Boolean(errors.comp3Amp)}
              helperText={errors.comp3Amp}
              disabled={!IsComputePowerEnabled()}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <span style={{ color: '#888', fontSize: '0.875rem' }}>AMP</span>
                  </InputAdornment>
                )
              }}
            />
            <TextField
              id="comp3Kw"
              type="number"
              name="comp3Kw"
              placeholder="Comp3 kw"
              value={values?.comp3Kw}
              onChange={(e) => {
                const newValue = e.target.value === '' ? null : e.target.value;
                formik.setFieldValue('comp3Kw', newValue);
              }}
              error={Boolean(errors.comp3Kw)}
              helperText={errors.comp3Kw}
              disabled={IsComputePowerEnabled()}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <span style={{ color: '#888', fontSize: '0.875rem' }}>KW</span>
                  </InputAdornment>
                )
              }}
            />
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="h5" sx={{ mt: 2 }}>
            Heating Power Information
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Heating Multi Stage Capable</InputLabel>
            <Select
              displayEmpty
              fullWidth
              id="heatingMultiStageCapable"
              input={<OutlinedInput error={Boolean(errors.type)} id="heatingMultiStageCapable" />}
              value={values.heatingMultiStageCapable}
              onChange={(event) => {
                formik.setFieldValue('heatingMultiStageCapable', event.target.value);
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
            {errors.heatingMultiStageCapable && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.heatingMultiStageCapable}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <Stack spacing={1}>
            <InputLabel>Heat Type</InputLabel>

            <Select
              displayEmpty
              fullWidth
              id="type"
              input={<OutlinedInput error={Boolean(errors.type)} id="type" />}
              value={values.type}
              onChange={(event) => {
                formik.setFieldValue('type', event.target.value);
              }}
              renderValue={(selected) => {
                if (!selected) {
                  return <Typography color="#9E9E9E">Select </Typography>;
                }

                const selectedType = heatTypeOptions.filter((item) => item.label === selected);
                return (
                  <Typography variant="subtitle2">
                    {selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}{' '}
                  </Typography>
                );
              }}
            >
              {heatTypeOptions.map((column) => (
                <MenuItem key={column.searchKey} value={column.label}>
                  <ListItemText primary={capitalizeFirstLetter(column.label)} />
                </MenuItem>
              ))}
            </Select>
            {errors.type && (
              <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                {errors.type}
              </FormHelperText>
            )}
          </Stack>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Stack spacing={1}>
            <InputLabel>Stage 1</InputLabel>
            {values.type === 'electric' && (
              <TextField
                type="number"
                id="stage1Kw"
                name="stage1Kw"
                placeholder="Stage1 kw"
                value={values?.stage1Kw}
                onChange={(e) => {
                  const newValue = e.target.value === '' ? null : e.target.value;
                  formik.setFieldValue('stage1Kw', newValue);
                }}
                error={Boolean(errors.stage1Kw)}
                helperText={errors.stage1Kw}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <span style={{ color: '#888', fontSize: '0.875rem' }}>KW</span>
                    </InputAdornment>
                  )
                }}
              />
            )}
            {values.type === 'gas' && (
              <TextField
                type="number"
                id="stage1Btu"
                name="stage1Btu"
                placeholder="Stage1 btu"
                value={values?.stage1Btu}
                onChange={(e) => {
                  const newValue = e.target.value === '' ? null : e.target.value;
                  formik.setFieldValue('stage1Btu', newValue);
                }}
                error={Boolean(errors.stage1Btu)}
                helperText={errors.stage1Btu}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <span style={{ color: '#888', fontSize: '0.875rem' }}>BTU</span>
                    </InputAdornment>
                  )
                }}
              />
            )}
          </Stack>
        </Grid>

        {values.heatingMultiStageCapable === 'Yes' && (
          <Grid item xs={12} sm={6}>
            <Stack spacing={1}>
              <InputLabel>Stage 2</InputLabel>
              {values.type === 'electric' && (
                <TextField
                  type="number"
                  id="stage2Kw"
                  name="stage2Kw"
                  placeholder="Stage2 kw"
                  value={values?.stage2Kw}
                  onChange={(e) => {
                    const newValue = e.target.value === '' ? null : e.target.value;
                    formik.setFieldValue('stage2Kw', newValue);
                  }}
                  error={Boolean(errors.stage2Kw)}
                  helperText={errors.stage2Kw}
                  fullWidth
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <span style={{ color: '#888', fontSize: '0.875rem' }}>KW</span>
                      </InputAdornment>
                    )
                  }}
                />
              )}
              {values.type === 'gas' && (
                <TextField
                  type="number"
                  id="stage2Btu"
                  name="stage2Btu"
                  placeholder="Stage2 btu"
                  value={values?.stage2Btu}
                  onChange={(e) => {
                    const newValue = e.target.value === '' ? null : e.target.value;
                    formik.setFieldValue('stage2Btu', newValue);
                  }}
                  error={Boolean(errors.stage2Btu)}
                  helperText={errors.stage2Btu}
                  fullWidth
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <span style={{ color: '#888', fontSize: '0.875rem' }}>BTU</span>
                      </InputAdornment>
                    )
                  }}
                />
              )}
            </Stack>
          </Grid>
        )}
      </Grid>
    </>
  );
};

export default PowerSettingsForm;
