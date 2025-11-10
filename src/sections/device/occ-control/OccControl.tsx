import React, { useEffect, useState, useRef } from 'react';
import { Formik, Form } from 'formik';
import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  Paper,
  Typography,
  Button,
  Select,
  OutlinedInput,
  SelectChangeEvent,
  MenuItem,
  ListItemText,
  Box
} from '@mui/material';

import { OccScheduleData, OccupiedHours, Schedule } from 'types/occ-control';
import { TemperatureModes } from 'types/device-control';

import { occScheduleValidationSchema } from './validation';
import { useGetOccDataByEui, useUpsertOccData } from 'hooks/lorawan/lorawan';
import { DropDownProps } from 'types/common';
import { useParams } from 'next/navigation';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

const initialValues: OccScheduleData = {
  tstatEUI: null,
  hostname: null,
  siteId: null,
  timeZone: '',
  schedule: {
    monday: {
      startAt: '00 07 * * 1',
      endAt: '00 17 * * 1',
      occTemp: 70,
      unOccTemp: 75,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    tuesday: {
      startAt: '00 07 * * 2',
      endAt: '00 17 * * 2',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    wednesday: {
      startAt: '00 07 * * 3',
      endAt: '00 17 * * 3',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    thursday: {
      startAt: '00 07 * * 4',
      endAt: '00 17 * * 4',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    friday: {
      startAt: '00 07 * * 5',
      endAt: '00 17 * * 5',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    saturday: {
      startAt: '00 07 * * 6',
      endAt: '00 17 * * 6',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    },
    sunday: {
      startAt: '00 07 * * 0',
      endAt: '00 17 * * 0',
      occTemp: 0,
      unOccTemp: 0,
      occMode: 'auto',
      unOccMode: 'auto'
    }
  }
};

const textFieldSx = {
  width: 105,
  '& .MuiFormHelperText-root': {
    whiteSpace: 'normal',
    wordWrap: 'break-word',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  }
};

const selectSx = {
  width: 105,
  maxWidth: 105
};

export function cronToTime(cron: string): string {
  const cronParts = cron?.split(' ') || [];

  if (cronParts.length < 2) {
    console.error(`Invalid cron format: ${cron}`);
    return '';
  }

  const [minute, hour] = cronParts;
  const formattedHour = hour ? hour.padStart(2, '0') : '00';
  const formattedMinute = minute ? minute.padStart(2, '0') : '00';

  return `${formattedHour}:${formattedMinute}`;
}

const OccControl = ({ deviceEUI, siteApplicationId }: { deviceEUI: string; siteApplicationId: string }) => {
  const params = useParams();
  const { id } = params;
  const { user } = useAuthStore();
  const { data: siteData } = useGetSiteByHostName(id as string);

  const { data } = useGetOccDataByEui(deviceEUI);
  const [patchObj, setPatchObj] = useState<OccScheduleData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const previousPayloadRef = useRef<any | null>(null);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const UpsertOccData = useUpsertOccData(logActivityChange);

  const days: Record<any, number> = {
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
    sunday: 7
  };

  useEffect(() => {
    if (data) {
      setPatchObj(data.data);
    }
  }, [data]);

  function timeToCron(time: string, day: any): string {
    const [hour, minute] = time.split(':');
    const dayOfWeek = days[day];
    return `${minute} ${hour} * * ${dayOfWeek}`;
  }

  const daysOfWeek: Array<keyof OccupiedHours> = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const getTemperatureModeOptions = () => {
    return Object.entries(TemperatureModes).map(([label, value]) => ({ label: label, value: value })) as DropDownProps[];
  };

  const handleSave = async (values: OccScheduleData) => {
    setIsSubmitting(true);

    try {
      const mappedData = {
        tstatEUI: values?.tstatEUI || deviceEUI,
        hostname: values?.hostname || id,
        timeZone: siteData?.serverTimezone,
        siteId: values?.siteId || siteApplicationId,
        schedule: daysOfWeek.reduce(
          (acc, day) => {
            acc[day] = {
              startAt: values.schedule[day].startAt,
              endAt: values.schedule[day].endAt,
              occTemp: values.schedule[day].occTemp,
              unOccTemp: values.schedule[day].unOccTemp,
              occMode: values.schedule[day].occMode,
              unOccMode: values.schedule[day].unOccMode
            };
            return acc;
          },
          {} as Record<any, Schedule>
        )
      };

      const previous = previousPayloadRef.current;
      previousPayloadRef.current = mappedData;

      if (user) {
        await UpsertOccData.mutateAsync({ user, payload: mappedData, previous });
      }
    } catch (error) {
      console.error('Error while saving:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Formik
      enableReinitialize
      initialValues={patchObj || initialValues}
      validationSchema={occScheduleValidationSchema}
      onSubmit={handleSave}
      validateOnBlur={true}
      validateOnChange={true}
      err
    >
      {({ errors, values, setFieldValue }) => {
        return (
          <>
            <Form>
              <TableContainer component={Paper} sx={{ overflowX: 'scroll' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell></TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          {day.charAt(0).toUpperCase() + day.slice(1)}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell align="center">Start</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <TextField
                            type="time"
                            value={cronToTime(values.schedule?.[day]?.startAt || '')}
                            onChange={(e) => {
                              const time = e.target.value;
                              setFieldValue(`schedule.${day}.startAt`, timeToCron(time, day));
                            }}
                            variant="outlined"
                            sx={textFieldSx}
                            size="small"
                            error={Boolean(errors.schedule?.[day]?.startAt)}
                            helperText={errors.schedule?.[day]?.startAt}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell align="center">End</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <TextField
                            type="time"
                            value={cronToTime(values.schedule?.[day]?.endAt || '')}
                            onChange={(e) => {
                              const time = e.target.value;
                              setFieldValue(`schedule.${day}.endAt`, timeToCron(time, day));
                            }}
                            variant="outlined"
                            sx={textFieldSx}
                            size="small"
                            error={Boolean(errors.schedule?.[day]?.endAt)}
                            helperText={errors.schedule?.[day]?.endAt}
                          />
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell align="center">Occ Temp</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <TextField
                            type="number"
                            value={values.schedule?.[day]?.occTemp.toString() || ''}
                            onChange={(e) => setFieldValue(`schedule.${day}.occTemp`, Number(e.target.value))}
                            variant="outlined"
                            size="small"
                            inputProps={{
                              style: { textAlign: 'center' }
                            }}
                            sx={textFieldSx}
                            error={Boolean(errors.schedule?.[day]?.occTemp)}
                            helperText={errors.schedule?.[day]?.occTemp}
                          />
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell align="center">unOcc Temp</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <TextField
                            type="number"
                            value={values.schedule?.[day]?.unOccTemp.toString() || ''}
                            onChange={(e) => setFieldValue(`schedule.${day}.unOccTemp`, Number(e.target.value))}
                            variant="outlined"
                            size="small"
                            inputProps={{
                              style: { textAlign: 'center' }
                            }}
                            sx={textFieldSx}
                            error={Boolean(errors.schedule?.[day]?.unOccTemp)}
                            helperText={errors.schedule?.[day]?.unOccTemp}
                          />
                        </TableCell>
                      ))}
                    </TableRow>

                    <TableRow>
                      <TableCell align="center">Occ Mode</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <Select
                            displayEmpty
                            id="type"
                            value={values.schedule?.[day]?.occMode || ''}
                            input={<OutlinedInput id="type" />}
                            sx={selectSx}
                            onChange={(event: SelectChangeEvent<string>) => {
                              setFieldValue(`schedule.${day}.occMode`, event.target.value);
                            }}
                            renderValue={(selected) => {
                              if (!selected) {
                                return <Typography>Select mode</Typography>;
                              }

                              const selectedOption = getTemperatureModeOptions().find((option) => option.value === selected);
                              return selectedOption ? selectedOption.label : 'Unknown mode';
                            }}
                          >
                            {getTemperatureModeOptions().map((option: DropDownProps) => (
                              <MenuItem key={option.value} value={option.value}>
                                <ListItemText primary={option.label} />
                              </MenuItem>
                            ))}
                          </Select>
                        </TableCell>
                      ))}
                    </TableRow>
                    <TableRow>
                      <TableCell align="center">unOcc Mode</TableCell>
                      {daysOfWeek.map((day) => (
                        <TableCell key={day} align="center">
                          <Select
                            displayEmpty
                            id="type"
                            value={values.schedule?.[day]?.unOccMode || ''}
                            input={<OutlinedInput id="type" />}
                            sx={selectSx}
                            onChange={(event: SelectChangeEvent<string>) => {
                              setFieldValue(`schedule.${day}.unOccMode`, event.target.value);
                            }}
                            renderValue={(selected) => {
                              if (!selected) {
                                return <Typography>Select mode</Typography>;
                              }

                              const selectedOption = getTemperatureModeOptions().find((option) => option.value === selected);
                              return selectedOption ? selectedOption.label : 'Unknown mode';
                            }}
                          >
                            {getTemperatureModeOptions().map((option: DropDownProps) => (
                              <MenuItem key={option.value} value={option.value}>
                                <ListItemText primary={option.label} />
                              </MenuItem>
                            ))}
                          </Select>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
              <Box display="flex" justifyContent="center" mt={2}>
                <Button variant="contained" size="small" type="submit" sx={{ width: 150 }} disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </Box>
            </Form>
          </>
        );
      }}
    </Formik>
  );
};

export default OccControl;
