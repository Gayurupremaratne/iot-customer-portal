import React, { useRef, useState, useEffect } from 'react';
import {
  Box,
  Button,
  ButtonGroup,
  CircularProgress,
  Grid,
  InputLabel,
  Stack,
  Switch,
  TextField,
  Typography,
  FormControlLabel
} from '@mui/material';
import { Form, FormikProvider, useFormik } from 'formik';

import AnimateButton from '@components/@extended/AnimateButton';
import { StyledGridOverlay } from '@components/third-party';
import { useGetDevice } from 'hooks/devices/device';
import { useUpdateDlc3Settings } from 'hooks/dlc3/dlc';
import { useSetOverride } from 'hooks/dlc/dlc';
import { useParams } from 'next/navigation';
import { overrideValidationSchema } from './overide-temperature-form-validation';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { getDlc3UnitSettingChanges } from 'utils/getDlc3UnitSettingChanges';
import { dlc3UnitSettingFieldsToCompare, DLC_TYPE } from 'types/common';
import { SetOverridePayload } from 'types/unit';
import { v4 as uuidv4 } from 'uuid';

interface OverRideFormProps {
  deviceId: string;
  closeModal: (value: boolean) => void;
  dlcType?: DLC_TYPE | null;
  overridePayload?: SetOverridePayload;
}

const OverrideForm = ({ deviceId, closeModal, dlcType, overridePayload }: OverRideFormProps) => {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [isOverrideOn, setIsOverrideOn] = useState(false);
  const [showAdvancedTime, setShowAdvancedTime] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

  const { isLoading, data } = useGetDevice(deviceId as string, Boolean(deviceId), false);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const updateSettings = useUpdateDlc3Settings(logActivityChange);
  const setOverride = useSetOverride();

  const previousOverrideRef = useRef<any>(null);

  // Check if DLC1 or DLC2
  const isDlc1OrDlc2 = dlcType === DLC_TYPE.DLC1 || dlcType === DLC_TYPE.DLC2;

  // Separate override payload for DLC1/DLC2 (not using dlc3DeviceSettings)
  const [dlc1Dlc2OverridePayload, setDlc1Dlc2OverridePayload] = useState<SetOverridePayload | null>(null);
  // Get current time in HH:MM format
  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  // Calculate end time based on duration
  const calculateEndTime = (startTime: string, durationMinutes: number) => {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    const endDate = new Date(startDate.getTime() + durationMinutes * 60000);
    return endDate.toTimeString().slice(0, 5);
  };

  // Predefined duration options
  const durationOptions = [
    { label: '5 min', value: 5 },
    { label: '10 min', value: 10 },
    { label: '15 min', value: 15 },
    { label: '20 min', value: 20 }
  ];

  // Get default setTemp for DLC1/DLC2 - use a reasonable default
  const getDefaultSetTemp = () => {
    if (isDlc1OrDlc2) {
      // For DLC1/DLC2, use value from overridePayload prop first, then dlc1Dlc2OverridePayload state, or default to 72
      return overridePayload?.data?.set_temp?.toString() || dlc1Dlc2OverridePayload?.data?.set_temp?.toString() || '72';
    }
    return data?.dlc3DeviceSettings?.override_settings.override_temp_value || '';
  };

  // Get default end time for DLC1/DLC2
  const getDefaultEndTime = () => {
    if (isDlc1OrDlc2) {
      // For DLC1/DLC2, calculate from current time with 15 min default duration
      return calculateEndTime(getCurrentTime(), 15);
    }
    return data?.dlc3DeviceSettings?.override_settings.override_end || calculateEndTime(getCurrentTime(), 15);
  };

  // Get default start time for DLC1/DLC2
  const getDefaultStartTime = () => {
    if (isDlc1OrDlc2) {
      // For DLC1/DLC2, use current time
      return getCurrentTime();
    }
    return data?.dlc3DeviceSettings?.override_settings.override_start || getCurrentTime();
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      overRideEnd: getDefaultEndTime(),
      overRideStart: getDefaultStartTime(),
      overRideTemperatureValue: getDefaultSetTemp()
    },
    validationSchema: overrideValidationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      // Handle DLC1/DLC2 override
      if (isDlc1OrDlc2) {
        // If toggling off, set expire_time to empty string
        let expireTime = '';
        if (isOverrideOn) {
          // Convert end time to expire_time format (ISO string or timestamp)
          const startDate = new Date();
          const [startHours, startMinutes] = values.overRideStart.split(':').map(Number);
          startDate.setHours(startHours, startMinutes, 0, 0);

          const endDate = new Date();
          const [endHours, endMinutes] = values.overRideEnd.split(':').map(Number);
          endDate.setHours(endHours, endMinutes, 0, 0);

          // If end time is before start time, assume it's the next day
          if (endDate <= startDate) {
            endDate.setDate(endDate.getDate() + 1);
          }
          expireTime = endDate.toISOString();
        }

        const payload: SetOverridePayload = {
          dlcType: dlcType,
          txId: uuidv4(),
          type: 'update_unit_override',
          data: {
            unit_number: Number(overridePayload?.data.unit_number),
            expire_time: expireTime,
            set_temp: Number(values.overRideTemperatureValue)
          }
        };

        try {
          await setOverride.mutateAsync({
            hostName: id as string,
            payload
          });
          closeModal(false);
          setSubmitting(false);
        } catch (error) {
          console.error('Error setting override:', error);
          setSubmitting(false);
        }
        return;
      }

      // Ensure data and dlc3DeviceSettings exist for DLC3
      if (!data || !data.dlc3DeviceSettings) {
        setSubmitting(false);
        return;
      }

      const updateOverrideSettings = {
        override_end: values.overRideEnd as string,
        override_start: values.overRideStart as string,
        override_status: isOverrideOn,
        override_temp_value: Number(values.overRideTemperatureValue)
      };

      const updateSettingsPayload = {
        id: data.id as string,
        hostName: id as string,
        unitId: data.unitNumber,
        data: {
          ...data.dlc3DeviceSettings,
          override_settings: updateOverrideSettings
        }
      };

      const previous = previousOverrideRef.current;
      previousOverrideRef.current = data.dlc3DeviceSettings;

      // Generate description for activity log
      const changesArr = getDlc3UnitSettingChanges(
        { data: previous },
        { data: { ...data.dlc3DeviceSettings, override_settings: updateOverrideSettings } },
        dlc3UnitSettingFieldsToCompare
      );
      const description = changesArr
        .map(
          (change: any) =>
            `${change.label} changed from "${change.oldValue}" to "${change.newValue}"` + (change.subform ? ` (${change.subform})` : '')
        )
        .join('; ');

      await updateSettings
        .mutateAsync({
          user: {
            firstName: user?.firstName ?? '',
            lastName: user?.lastName ?? ''
          },
          payload: updateSettingsPayload,
          previous,
          description
        })
        .then(() => {
          closeModal(false);
          setSubmitting(false);
        });
    }
  });

  const { values, errors } = formik;

  // Check if form should be disabled (when expire_time is not empty for DLC1/DLC2)
  const isFormDisabled = Boolean(isDlc1OrDlc2 && overridePayload?.data?.expire_time && overridePayload.data.expire_time !== '');

  // Initialize override payload for DLC1/DLC2
  useEffect(() => {
    if (isDlc1OrDlc2 && dlcType) {
      // If overridePayload is provided, use it; otherwise create a default
      if (overridePayload) {
        setDlc1Dlc2OverridePayload(overridePayload);
        // Set toggle state based on whether expire_time is not empty
        setIsOverrideOn(overridePayload.data?.expire_time !== undefined && overridePayload.data.expire_time !== '');
      } else {
        // Initialize SetOverridePayload for DLC1/DLC2
        const defaultEndTime = calculateEndTime(getCurrentTime(), 15);
        const endDate = new Date();
        const [endHours, endMinutes] = defaultEndTime.split(':').map(Number);
        endDate.setHours(endHours, endMinutes, 0, 0);

        const initialPayload: SetOverridePayload = {
          dlcType: dlcType,
          txId: '',
          type: 'update_unit_override',
          data: {
            unit_number: data?.unitNumber as number,
            expire_time: endDate.toISOString(),
            set_temp: 72
          }
        };

        setDlc1Dlc2OverridePayload(initialPayload);
        setIsOverrideOn(true);
      }
      setSelectedDuration(15); // Default to 15 minutes
    }
  }, [isDlc1OrDlc2, dlcType, overridePayload]);

  // Initialize override status based on existing data for DLC3
  useEffect(() => {
    if (!isDlc1OrDlc2 && data?.dlc3DeviceSettings?.override_settings) {
      setIsOverrideOn(data.dlc3DeviceSettings.override_settings.override_status);

      // Initialize selected duration based on existing time difference
      const startTime = data.dlc3DeviceSettings.override_settings.override_start;
      const endTime = data.dlc3DeviceSettings.override_settings.override_end;
      if (startTime && endTime) {
        const start = new Date(`2000-01-01T${startTime}:00`);
        const end = new Date(`2000-01-01T${endTime}:00`);
        const diffMinutes = Math.round((end.getTime() - start.getTime()) / (1000 * 60));

        // Check if the difference matches any of our predefined durations
        const matchingDuration = durationOptions.find((option) => option.value === diffMinutes);
        if (matchingDuration) {
          setSelectedDuration(matchingDuration.value);
        }
      }
    }
  }, [data, isDlc1OrDlc2]);

  if (isLoading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <Stack sx={{ padding: 3 }}>
      <FormikProvider value={formik}>
        <Form>
          <Grid container spacing={3}>
            {/* Override ON/OFF Toggle */}
            <Grid item xs={12}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                <Typography variant="h5">Temperature Override</Typography>
                <FormControlLabel
                  control={
                    <Switch
                      checked={isOverrideOn}
                      onChange={(e) => setIsOverrideOn(e.target.checked)}
                      color={isOverrideOn ? 'primary' : 'default'}
                      size="medium"
                    />
                  }
                  label={
                    <Typography variant="h6" color={isOverrideOn ? 'primary' : 'textSecondary'}>
                      {isOverrideOn ? 'Override ON' : 'Override OFF'}
                    </Typography>
                  }
                />
              </Stack>
            </Grid>

            {/* Temperature Set Point */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel sx={{ fontWeight: 600 }}>Set Point Temperature</InputLabel>
                <TextField
                  type="number"
                  id="overRideTemperatureValue"
                  name="overRideTemperatureValue"
                  placeholder="Enter temperature"
                  value={values?.overRideTemperatureValue}
                  onChange={(e) => {
                    const newValue = e.target.value === '' ? null : e.target.value;
                    formik.setFieldValue('overRideTemperatureValue', newValue);
                  }}
                  error={Boolean(errors.overRideTemperatureValue)}
                  helperText={errors.overRideTemperatureValue}
                  fullWidth
                  disabled={isFormDisabled}
                />
              </Stack>
            </Grid>

            {/* Duration Selection */}
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel sx={{ fontWeight: 600 }}>Duration</InputLabel>
                <ButtonGroup variant="outlined" fullWidth>
                  {durationOptions.map((option) => (
                    <Button
                      key={option.value}
                      onClick={() => {
                        const newEndTime = calculateEndTime(values.overRideStart, option.value);
                        formik.setFieldValue('overRideEnd', newEndTime);
                        setSelectedDuration(option.value);
                      }}
                      variant="outlined"
                      size="medium"
                      disabled={isFormDisabled}
                      sx={{
                        borderColor: selectedDuration === option.value ? 'primary.main' : 'primary.900',
                        color: selectedDuration === option.value ? 'primary.main' : 'text.primary',
                        '&:hover': {
                          borderColor: selectedDuration === option.value ? 'primary.dark' : 'grey.400'
                        }
                      }}
                    >
                      {option.label}
                    </Button>
                  ))}
                </ButtonGroup>
              </Stack>
            </Grid>

            {/* Advanced Time Settings */}
            <Grid item xs={12}>
              <Button
                variant="text"
                onClick={() => setShowAdvancedTime(!showAdvancedTime)}
                disabled={isFormDisabled}
                sx={{ textTransform: 'none', mb: 1 }}
              >
                {showAdvancedTime ? 'Hide' : 'Show'} Advanced Time Settings
              </Button>
            </Grid>

            {showAdvancedTime && (
              <>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel>Start Time</InputLabel>
                    <TextField
                      type="time"
                      id="overRideStart"
                      name="overRideStart"
                      value={values?.overRideStart}
                      onChange={formik.handleChange}
                      error={Boolean(errors.overRideStart)}
                      helperText={errors.overRideStart}
                      fullWidth
                      disabled={isFormDisabled}
                    />
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack spacing={1}>
                    <InputLabel>End Time</InputLabel>
                    <TextField
                      type="time"
                      id="overRideEnd"
                      name="overRideEnd"
                      value={values?.overRideEnd}
                      onChange={formik.handleChange}
                      error={Boolean(errors.overRideEnd)}
                      helperText={errors.overRideEnd}
                      fullWidth
                      disabled={isFormDisabled}
                    />
                  </Stack>
                </Grid>
              </>
            )}
          </Grid>

          {/* Action Buttons */}
          <Stack direction="row" justifyContent="center" spacing={2} sx={{ mt: 4 }}>
            <Button onClick={() => closeModal(false)} variant="outlined" size="large" sx={{ minWidth: 120 }}>
              Cancel
            </Button>
            <AnimateButton>
              <Button
                variant="contained"
                type="submit"
                size="large"
                sx={{ minWidth: 120 }}
                color={isOverrideOn ? 'primary' : 'secondary'}
                disabled={isOverrideOn && isFormDisabled}
              >
                {isOverrideOn ? 'Save' : 'Turn Off'}
              </Button>
            </AnimateButton>
          </Stack>
        </Form>
      </FormikProvider>
    </Stack>
  );
};

export default OverrideForm;
