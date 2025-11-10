'use client';

import IconButton from '@components/@extended/IconButton';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  TextField,
  Typography,
  Paper,
  Box,
  InputAdornment,
  Stack,
  Divider
} from '@mui/material';
import { Trash } from 'iconsax-react';
import { Dlc3Schedule } from 'types/site';
import { parseTime } from 'utils/converter';
import { v4 as uuidv4 } from 'uuid';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

interface OccupancySettingsFormProps {
  formik: any;
  errors: any;
  initialValues: any;
}

const days = [
  { label: 'Monday', value: 'monday' },
  { label: 'Tuesday', value: 'tuesday' },
  { label: 'Wednesday', value: 'wednesday' },
  { label: 'Thursday', value: 'thursday' },
  { label: 'Friday', value: 'friday' },
  { label: 'Saturday', value: 'saturday' },
  { label: 'Sunday', value: 'sunday' }
];

const OccupiedHours = ({ formik, errors, initialValues }: OccupancySettingsFormProps) => {
  const { values, setFieldValue, setFieldError } = formik;

  const handleAddSchedule = (day: string) => {
    const uuid = uuidv4();
    const newSchedule = {
      temp: '',
      start_time: null,
      end_time: null,
      description:
        values.schedules && Object.keys(values.schedules).length > 0
          ? `Schedule ${Object.keys(values.schedules).length + 1}`
          : 'Schedule 1',
      uuid: uuid,
      day: day,
      row_id: 1,
      created_at: null
    };

    setFieldValue('schedules', [...values.schedules, newSchedule]);
    setFieldValue(`occupancySetting.${day}.start_time`, initialValues[day].start_time);
    setFieldValue(`occupancySetting.${day}.end_time`, initialValues[day].end_time);
  };

  const getMinStartTime = (schedules: Record<string, Dlc3Schedule[]>, day: string): string => {
    let latestEndTime: string | null = null;

    values.schedules.forEach((schedule: Dlc3Schedule) => {
      if (schedule.day === day && schedule.end_time) {
        if (!latestEndTime || schedule.end_time > latestEndTime) {
          latestEndTime = schedule.end_time;
        }
      }
    });

    return latestEndTime ?? '00:00'; // Ensure it always returns a string
  };

  const returnSchedule = (day: string) => {
    return values.schedules.map(
      (schedule: Dlc3Schedule, scheduleIndex: number) =>
        schedule.day === day && (
          <Stack key={scheduleIndex}>
            <Box display="flex" marginBottom={1} justifyContent="left">
              <TextField
                fullWidth
                size="small"
                variant="outlined"
                value={schedule.description || ''}
                onChange={(e) => {
                  const newKey = e.target.value;

                  setFieldValue(`schedules.${scheduleIndex}.description`, newKey);
                }}
                error={Boolean(errors.schedules?.[scheduleIndex]?.description)}
                helperText={errors.schedules?.[scheduleIndex]?.description || ''}
              />
              <IconButton
                color="error"
                onClick={() => {
                  const updatedSchedules = values.schedules.filter((_: Dlc3Schedule, index: number) => index !== scheduleIndex);
                  setFieldValue('schedules', updatedSchedules);
                }}
              >
                <Trash />
              </IconButton>
            </Box>
            <Box display="flex" gap={0.5} justifyContent="center">
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  ampm={false}
                  value={schedule.start_time ? parseTime(schedule.start_time) : null}
                  format="HH:mm"
                  minTime={parseTime('00:00')}
                  maxTime={parseTime('23:59')}
                  onChange={(newValue) => {
                    if (!newValue) {
                      setFieldValue(`schedules.${scheduleIndex}.start_time`, '');
                      return;
                    }
                    const time =
                      typeof newValue === 'string'
                        ? newValue
                        : `${newValue.getHours().toString().padStart(2, '0')}:${newValue.getMinutes().toString().padStart(2, '0')}`;
                    if (values.schedules.filter((schedule: Dlc3Schedule) => schedule.day === day).length > 1) {
                      const minStartTime = getMinStartTime(values.schedules, day);
                      setFieldError(`schedules.${scheduleIndex}.start_time`, null);
                      if (time < minStartTime) {
                        setFieldError(`schedules.${scheduleIndex}.start_time`, `Time must be after ${minStartTime}`);
                        return;
                      }
                    }
                    setFieldValue(`schedules.${scheduleIndex}.start_time`, time);
                  }}
                  slotProps={{
                    textField: {
                      sx: { width: 105 },
                      variant: 'outlined',
                      size: 'small',
                      error: Boolean(errors[`schedules[${scheduleIndex}].start_time`] || errors?.schedules?.[scheduleIndex]?.start_time),
                      helperText: errors[`schedules[${scheduleIndex}].start_time`] || errors?.schedules?.[scheduleIndex]?.start_time
                    }
                  }}
                />
              </LocalizationProvider>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  ampm={false}
                  value={schedule.end_time ? parseTime(schedule.end_time) : null}
                  format="HH:mm"
                  minTime={parseTime('00:00')}
                  maxTime={parseTime('23:59')}
                  onChange={(newValue) => {
                    if (!newValue) {
                      setFieldValue(`schedules.${scheduleIndex}.end_time`, '');
                      return;
                    }
                    const time =
                      typeof newValue === 'string'
                        ? newValue
                        : `${newValue.getHours().toString().padStart(2, '0')}:${newValue.getMinutes().toString().padStart(2, '0')}`;
                    setFieldError(`schedules.${scheduleIndex}.end_time`, null);
                    if (parseTime(schedule.start_time) > parseTime(time)) {
                      setFieldError(`schedules.${scheduleIndex}.end_time`, `Time must be after ${schedule.start_time}`);
                    }
                    setFieldValue(`schedules.${scheduleIndex}.end_time`, time);
                  }}
                  slotProps={{
                    textField: {
                      sx: { width: 105 },
                      variant: 'outlined',
                      size: 'small',
                      error: Boolean(errors[`schedules[${scheduleIndex}].end_time`] || errors?.schedules?.[scheduleIndex]?.end_time),
                      helperText: errors[`schedules[${scheduleIndex}].end_time`] || errors?.schedules?.[scheduleIndex]?.end_time
                    }
                  }}
                />
              </LocalizationProvider>
              <TextField
                size="small"
                variant="outlined"
                disabled={!schedule.start_time || !schedule.end_time}
                value={String(schedule.temp)}
                onChange={(e) => {
                  const selectedValue = e.target.value;
                  setFieldError(`schedules.${scheduleIndex}.temp`, null);

                  if (selectedValue) {
                    setFieldValue(`schedules.${scheduleIndex}.temp`, Number(selectedValue));
                  } else {
                    setFieldValue(`schedules.${scheduleIndex}.temp`, selectedValue);
                  }

                  if (selectedValue === '') {
                    setFieldError(`schedules.${scheduleIndex}.temp`, 'Temperature must be a number');
                    return;
                  }

                  if (isNaN(Number(selectedValue))) {
                    setFieldError(`schedules.${scheduleIndex}.temp`, 'Temperature must be a number');
                    return;
                  }

                  const numericValue = Number(selectedValue);

                  if (numericValue > 80) {
                    setFieldError(`schedules.${scheduleIndex}.temp`, 'Temperature must be less than 80');
                  } else if (numericValue < 55) {
                    setFieldError(`schedules.${scheduleIndex}.temp`, 'Temperature must be more than 55');
                  }
                }}
                sx={{ width: 90 }}
                inputProps={{
                  min: 55,
                  max: 80
                }}
                InputProps={{
                  endAdornment: <InputAdornment position="end">°F</InputAdornment>
                }}
                error={Boolean(errors[`schedules[${scheduleIndex}].temp`] || errors?.schedules?.[scheduleIndex]?.temp)}
                helperText={errors[`schedules[${scheduleIndex}].temp`] || errors?.schedules?.[scheduleIndex]?.temp}
              />
            </Box>
            <Divider sx={{ borderWidth: 1, margin: 1 }} />
          </Stack>
        )
    );
  };

  return (
    <TableContainer component={Paper} sx={{ color: '#fff', p: 3, borderRadius: 2 }}>
      <Typography variant="h6" fontWeight="bold" sx={{ p: 2 }}>
        Occupied Hours
      </Typography>
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell></TableCell>
              {days.map((day) => (
                <TableCell key={day.value} align="center">
                  {day.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow key={0}>
              <TableCell>Default</TableCell>
              {days.map((day) => (
                <TableCell key={day.value} align="center">
                  <Box display="flex" gap={0.5} justifyContent="left">
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <TimePicker
                        ampm={false}
                        value={
                          values.occupancySetting[`${day.value}`].start_time
                            ? parseTime(values.occupancySetting[`${day.value}`].start_time)
                            : null
                        }
                        format="HH:mm"
                        minTime={parseTime('00:00')}
                        maxTime={parseTime('23:59')}
                        onChange={(newValue) => {
                          if (!newValue) {
                            setFieldValue(`occupancySetting.${day.value}.start_time`, '');
                            return;
                          }
                          const time =
                            typeof newValue === 'string'
                              ? newValue
                              : `${newValue.getHours().toString().padStart(2, '0')}:${newValue.getMinutes().toString().padStart(2, '0')}`;
                          setFieldValue(`occupancySetting.${day.value}.start_time`, time);
                        }}
                        slotProps={{
                          textField: {
                            sx: { width: 105 },
                            variant: 'outlined',
                            size: 'small',
                            disabled: values.schedules.find((schedule: Dlc3Schedule) => schedule.day === day.value),
                            error: Boolean(errors[`occupancySetting.${day.value}.start_time`]),
                            helperText: errors[`occupancySetting.${day.value}.start_time`]
                          }
                        }}
                      />
                    </LocalizationProvider>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <TimePicker
                        ampm={false}
                        value={
                          values.occupancySetting[`${day.value}`].end_time
                            ? parseTime(values.occupancySetting[`${day.value}`].end_time)
                            : null
                        }
                        format="HH:mm"
                        minTime={parseTime('00:00')}
                        maxTime={parseTime('23:59')}
                        onChange={(newValue) => {
                          if (!newValue) {
                            setFieldValue(`occupancySetting.${day.value}.end_time`, '');
                            return;
                          }
                          const time =
                            typeof newValue === 'string'
                              ? newValue
                              : `${newValue.getHours().toString().padStart(2, '0')}:${newValue.getMinutes().toString().padStart(2, '0')}`;
                          if (values.occupancySetting[`${day.value}`].start_time > time) {
                            setFieldError(
                              `occupancySetting.${day.value}.end_time`,
                              `Time must be after ${values.occupancySetting[`${day.value}`].start_time}`
                            );
                          } else {
                            setFieldValue(`occupancySetting.${day.value}.end_time`, time);
                          }
                        }}
                        slotProps={{
                          textField: {
                            sx: { width: 105 },
                            variant: 'outlined',
                            size: 'small',
                            disabled:
                              values.schedules.find((schedule: Dlc3Schedule) => schedule.day === day.value) ||
                              !values.occupancySetting[`${day.value}`].start_time,
                            error: Boolean(errors[`occupancySetting.${day.value}.end_time`]),
                            helperText: errors[`occupancySetting.${day.value}.end_time`]
                          }
                        }}
                      />
                    </LocalizationProvider>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
            <TableRow>
              <TableCell></TableCell>

              <TableCell key={'monday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('monday')}
              </TableCell>
              <TableCell key={'tuesday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('tuesday')}
              </TableCell>
              <TableCell key={'wednesday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('wednesday')}
              </TableCell>
              <TableCell key={'thursday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('thursday')}
              </TableCell>
              <TableCell key={'friday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('friday')}
              </TableCell>
              <TableCell key={'saturday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('saturday')}
              </TableCell>
              <TableCell key={'sunday'} align="center" sx={{ verticalAlign: 'top' }}>
                {returnSchedule('sunday')}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell></TableCell>
              {days.map((day, index) => (
                <TableCell key={index} align="center">
                  <Button
                    variant="outlined"
                    sx={{ m: 2, color: '#00BFA5', textTransform: 'none' }}
                    onClick={() => handleAddSchedule(days[index].value)}
                  >
                    Add New Schedule
                  </Button>
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </Box>
    </TableContainer>
  );
};

export default OccupiedHours;
