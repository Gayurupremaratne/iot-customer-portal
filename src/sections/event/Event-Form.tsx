import { useEffect, useState } from 'react';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { Form, FormikProvider, useFormik } from 'formik';

// ASSETS
import { Trash } from 'iconsax-react';

// TYPES
import { DropDownProps, FormActions } from 'types/common';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import LoadingButton from 'components/@extended/LoadingButton';
import {
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  FormHelperText,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Radio,
  RadioGroup,
  Select,
  SelectChangeEvent
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DayOfWeek, Month, RecurrenceType } from 'types/common';
import { useParams } from 'next/navigation';
import { capitalizeEachWord, capitalizeFirstLetter } from 'utils/formatter';
import { Box } from '@mui/system';
import { EventFormSchema } from './event-form-validation';
import { Event, EventRecurrence } from 'types/events';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { PROTOCOL_TYPE } from 'types/unit';
import { useAddEvent, useDeleteEvent, useEditEvent } from 'hooks/events/events';
import { StyledGridOverlay } from '@components/third-party';
import { DeviceTypes, QueryParams } from 'types/device';
import { useGetDevices } from 'hooks/devices/device';
import moment from 'moment';

const recurrencePatterns = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'YEARLY', label: 'Yearly' }
];

const daysOfTheWeek = [
  { id: DayOfWeek[0], label: capitalizeFirstLetter(DayOfWeek[0]) },
  { id: DayOfWeek[1], label: capitalizeFirstLetter(DayOfWeek[1]) },
  { id: DayOfWeek[2], label: capitalizeFirstLetter(DayOfWeek[2]) },
  { id: DayOfWeek[3], label: capitalizeFirstLetter(DayOfWeek[3]) },
  { id: DayOfWeek[4], label: capitalizeFirstLetter(DayOfWeek[4]) },
  { id: DayOfWeek[5], label: capitalizeFirstLetter(DayOfWeek[5]) },
  { id: DayOfWeek[6], label: capitalizeFirstLetter(DayOfWeek[6]) }
];

const daysOfTheMonth = [
  { id: 1, label: capitalizeFirstLetter('First') },
  { id: 2, label: capitalizeFirstLetter('Second') },
  { id: 3, label: capitalizeFirstLetter('Third') },
  { id: 4, label: capitalizeFirstLetter('Fourth') },
  { id: 5, label: capitalizeFirstLetter('Last') }
];

const monthsOfYear = [
  { id: Month[0], label: capitalizeFirstLetter(Month[0]) },
  { id: Month[1], label: capitalizeFirstLetter(Month[1]) },
  { id: Month[2], label: capitalizeFirstLetter(Month[2]) },
  { id: Month[3], label: capitalizeFirstLetter(Month[3]) },
  { id: Month[4], label: capitalizeFirstLetter(Month[4]) },
  { id: Month[5], label: capitalizeFirstLetter(Month[5]) },
  { id: Month[6], label: capitalizeFirstLetter(Month[6]) },
  { id: Month[7], label: capitalizeFirstLetter(Month[7]) },
  { id: Month[8], label: capitalizeFirstLetter(Month[8]) },
  { id: Month[9], label: capitalizeFirstLetter(Month[9]) },
  { id: Month[10], label: capitalizeFirstLetter(Month[10]) },
  { id: Month[11], label: capitalizeFirstLetter(Month[11]) }
];

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250
    }
  }
};

const EventForm = ({ event, action, closeModal }: { event?: Event | null; action: FormActions; closeModal: (value: boolean) => void }) => {
  const params = useParams();
  const { id } = params;
  const [duration, setDuration] = useState<string>('');
  const CreateEvent = useAddEvent();
  const EditEvent = useEditEvent();
  const DeleteEvent = useDeleteEvent();
  const deviceParams: QueryParams = {
    pageNumber: 1,
    perPage: 50,
    deviceTypeName: DeviceTypes.TSTAT,
    hostName: id as string
  };
  const { isLoading: loadingDevices, data: data } = useGetDevices(deviceParams);

  const getInitialValues = () => {
    return {
      description: event?.description || '',
      holidayTemplateId: (id as string) || '',
      type: event?.DLC3EventsRecurrencePattern?.type || 'DAILY',
      interval: event?.DLC3EventsRecurrencePattern?.interval || null,
      dayOfMonth: event?.DLC3EventsRecurrencePattern?.dayOfMonth || null,
      weekOfMonth: event?.DLC3EventsRecurrencePattern?.weekOfMonth || null,
      dayOfWeek: event?.DLC3EventsRecurrencePattern?.dayOfWeek || null,
      month: event?.DLC3EventsRecurrencePattern?.month || null,
      startDate: event?.DLC3EventsRecurrencePattern?.startDate || null,
      endDate: event?.DLC3EventsRecurrencePattern?.endDate || null,
      startTime: event?.DLC3EventsRecurrencePattern?.startAt || '',
      endTime: event?.DLC3EventsRecurrencePattern?.endAt || '',
      hostname: event?.hostName ?? (id as string),
      unitId: event?.unitNo || undefined,
      setTemp: event?.setTemp || null
    };
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
  };

  const handleDelete = async () => {
    DeleteEvent.mutateAsync(event?.id as string);
    setOpenAlert(!openAlert);
    closeModal(false);
  };

  const getUnits = () => {
    const unitList = data?.data.map((item) => item);
    if (unitList && unitList.length > 0) {
      const units = unitList
        .filter((data) => data.comProtocolId !== PROTOCOL_TYPE.LORAWAN)
        .map((data) => {
          return {
            value: data.unitNumber,
            label: capitalizeEachWord(data.deviceName)
          };
        })
        .sort((a: any, b: any) => {
          const valA = a.value;
          const valB = b.value;

          if (typeof valA === 'number' && typeof valB === 'number') {
            return valA - valB;
          }

          if (typeof valA === 'string' && typeof valB === 'string') {
            return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: 'base' });
          }

          return String(valA).localeCompare(String(valB), undefined, { numeric: true, sensitivity: 'base' });
        });

      return units as unknown as DropDownProps[];
    }
    return [];
  };

  const getDateString = (date: string): string => {
    const normalizedDate = new Date(date);
    const year = normalizedDate.getFullYear();
    const month = String(normalizedDate.getMonth() + 1).padStart(2, '0');
    const day = String(normalizedDate.getDate()).padStart(2, '0');
    const localDate = `${year}-${month}-${day}`;

    return localDate;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: EventFormSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const payload: EventRecurrence = {
        type: values.type,
        interval: values.interval ?? 0,
        dayOfMonth: values.dayOfMonth,
        weekOfMonth: values.weekOfMonth,
        dayOfWeek: values.dayOfWeek,
        month: values.month,
        startDate: getDateString(values.startDate as string),
        endDate: getDateString(values.endDate as string),
        description: values.description,
        startTime: values.startTime,
        endTime: values.endTime,
        hostname: values.hostname,
        unitId: values.unitId,
        setTemp: values.setTemp,
        dLC3EventsRecurrencePatternId: event?.dLC3EventsRecurrencePatternId
      };
      if (action === FormActions.ADD) {
        CreateEvent.mutateAsync(payload).then(() => closeModal(false));
      } else {
        EditEvent.mutateAsync({ id: event?.id as string, payload: payload }).then(() => closeModal(false));
      }
      setSubmitting(false);
    }
  });

  const { values, errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue, handleChange, setFieldError } = formik;

  useEffect(() => {
    if (values.startTime && values.endTime) {
      const referenceDate = '1970-01-01';

      const startMoment = moment(`${referenceDate} ${values?.startTime}`, 'YYYY-MM-DD HH:mm');
      const endMoment = moment(`${referenceDate} ${values?.endTime}`, 'YYYY-MM-DD HH:mm');

      const diff = endMoment.diff(startMoment, 'seconds');

      setDuration(moment.utc(diff * 1000).format('HH:mm'));
    }
  }, [values.startTime, values.endTime]);

  if (loadingDevices) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Event' : 'Add Event'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container>
              <Grid item md={11} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="description">Description*</InputLabel>
                      <TextField
                        fullWidth
                        id="description"
                        placeholder="Enter Description"
                        {...getFieldProps('description')}
                        error={Boolean(touched.description && errors.description)}
                        helperText={(touched.description && errors.description) || ''}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="unit">Unit*</InputLabel>
                      <Select
                        fullWidth
                        displayEmpty
                        id="unitId"
                        {...getFieldProps('unitId')}
                        renderValue={(selected) => {
                          if (!selected) {
                            return <Typography color="#9E9E9E">Select Unit</Typography>;
                          }

                          const selectedType = getUnits().find((item) => item.value === values.unitId)?.label;
                          return <Typography>{selectedType ? selectedType : undefined}</Typography>;
                        }}
                        onChange={(event: SelectChangeEvent<string>) => {
                          const selectedValue = event.target.value;
                          setFieldValue('unitId', selectedValue);
                        }}
                        style={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        {getUnits().map((column: any) => (
                          <MenuItem key={column.value} value={column.value}>
                            {column.label}
                          </MenuItem>
                        ))}
                      </Select>
                      <Box sx={{ minHeight: '20px' }}>
                        {touched.unitId && errors.unitId && (
                          <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                            {errors.unitId}
                          </FormHelperText>
                        )}
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="setTemp">Set Temperature*</InputLabel>
                      <TextField
                        fullWidth
                        id="setTemp"
                        placeholder="Enter Temperature"
                        {...getFieldProps('setTemp')}
                        error={Boolean(touched.setTemp && errors.setTemp)}
                        helperText={(touched.setTemp && errors.setTemp) || ''}
                      />
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="h5" sx={{ mt: 2 }}>
                      Event Time
                    </Typography>
                  </Grid>
                  <Grid item sm={4} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="startTime">Start Time*</InputLabel>
                      <TextField
                        id="startTime"
                        fullWidth
                        type="time"
                        value={values.startTime}
                        onChange={(e) => {
                          const time = e.target.value;

                          setFieldValue('startTime', time);
                        }}
                        variant="outlined"
                        size="medium"
                        error={Boolean(touched.startTime && errors.startTime)}
                        helperText={(touched.startTime && errors.startTime ? String(errors.startTime) : undefined) || ''}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={4} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="endTime">End Time*</InputLabel>
                      <TextField
                        id="endTime"
                        fullWidth
                        type="time"
                        value={values.endTime}
                        onChange={(e) => {
                          const time = e.target.value;

                          setFieldValue('endTime', time);
                        }}
                        variant="outlined"
                        size="medium"
                        error={Boolean(touched.endTime && errors.endTime)}
                        helperText={(touched.endTime && errors.endTime ? String(errors.endTime) : undefined) || ''}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={4} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="duration">Duration</InputLabel>
                      <TextField fullWidth id="duration" disabled value={duration} />
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="h5" sx={{ mt: 2 }}>
                      Recurrence Pattern
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Stack spacing={1}>
                      <FormControl>
                        <RadioGroup
                          aria-label="pattern"
                          value={formik.values.type.toString()}
                          onChange={(e) => {
                            setFieldValue('type', e.target.value.toString()).then(() => {
                              setFieldError('interval', undefined);
                              setFieldError('dayOfWeek', undefined);
                              setFieldError('dayOfMonth', undefined);
                              setFieldError('weekOfMonth', undefined);
                              setFieldError('month', undefined);
                            });
                            setFieldValue('dayOfWeek', null);
                            setFieldValue('interval', '');
                            setFieldValue('dayOfMonth', '');
                          }}
                          name="pattern"
                          id="pattern"
                        >
                          {recurrencePatterns.map((pattern) => (
                            <FormControlLabel
                              key={pattern.value}
                              value={pattern.value.toString()}
                              control={<Radio sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }} />}
                              label={pattern.label}
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <Box sx={{ minHeight: '20px' }}>
                        {formik.errors?.type && (
                          <FormHelperText error id="standard-weight-helper-text-name-login">
                            {formik.errors?.type}
                          </FormHelperText>
                        )}
                      </Box>
                    </Stack>
                  </Grid>
                  <Grid item sm={9} xs={12}>
                    {/* daily */}
                    {values.type === RecurrenceType[0] && (
                      <Stack direction={'column'} spacing={2}>
                        <Stack direction={'row'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={values.dayOfWeek === null}
                                onChange={(e) => {
                                  setFieldValue('dayOfWeek', e.target.checked ? null : []);
                                  setFieldValue('interval', '');
                                }}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label="Every"
                          />

                          <TextField
                            fullWidth
                            label="days*"
                            disabled={values.dayOfWeek !== null}
                            id="interval"
                            placeholder="Enter Interval"
                            value={values.type === 'DAILY' && values.dayOfWeek === null ? values.interval : null}
                            onChange={handleChange}
                            error={values.type === 'DAILY' && values.dayOfWeek === null && Boolean(touched.interval && errors.interval)}
                            helperText={(values.type === 'DAILY' && values.dayOfWeek === null && touched.interval && errors.interval) || ''}
                          />
                        </Stack>
                        <Stack direction={'row'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={Array.isArray(values.dayOfWeek)}
                                onChange={(e) => {
                                  setFieldValue(
                                    'dayOfWeek',
                                    e.target.checked ? [DayOfWeek[1], DayOfWeek[2], DayOfWeek[3], DayOfWeek[4], DayOfWeek[5]] : []
                                  );
                                  setFieldValue('interval', 1);
                                }}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label="Every Weekday"
                          />
                        </Stack>
                      </Stack>
                    )}
                    {/* weekly */}
                    {values.type === RecurrenceType[1] && (
                      <Stack direction={'column'} spacing={2}>
                        <Stack direction={'row'}>
                          <Typography sx={{ width: '50%' }}>Recurs every</Typography>
                          <TextField
                            fullWidth
                            label="Week(s)"
                            id="interval"
                            placeholder="Week(s)"
                            value={values.type === 'WEEKLY' ? values.interval : null}
                            onChange={handleChange}
                            error={values.type === 'WEEKLY' && Boolean(touched.interval && errors.interval)}
                            helperText={(values.type === 'WEEKLY' && touched.interval && errors.interval) || ''}
                          />
                        </Stack>
                        <Stack direction={'row'}>
                          <Typography sx={{ width: '50%' }}>week(s) on:</Typography>
                          <Stack width={'100%'}>
                            <FormControl fullWidth>
                              <Select
                                labelId="dayOfTheWeek"
                                id="dayOfTheWeek"
                                multiple
                                value={values?.dayOfWeek && values?.dayOfWeek?.length > 0 ? values.dayOfWeek : []}
                                displayEmpty
                                input={<OutlinedInput error={Boolean(touched.dayOfWeek && errors.dayOfWeek)} id="type" />}
                                onChange={(e: SelectChangeEvent<string[]>) => {
                                  const {
                                    target: { value }
                                  } = e;
                                  setFieldValue('dayOfWeek', [...value]);
                                }}
                                renderValue={(selected) => {
                                  if (selected.length === 0) {
                                    return <Typography color="#9E9E9E">Select Days</Typography>;
                                  }

                                  return (
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                      {selected.map((item) => (
                                        <Chip
                                          key={item}
                                          label={capitalizeFirstLetter(item)}
                                          variant="filled"
                                          color="primary"
                                          size="small"
                                        />
                                      ))}
                                    </Box>
                                  );
                                }}
                                MenuProps={MenuProps}
                              >
                                {daysOfTheWeek.map((column) => (
                                  <MenuItem key={column.id} value={column.id}>
                                    <Checkbox checked={values.dayOfWeek?.includes(column.id)} />
                                    <ListItemText primary={capitalizeFirstLetter(column.label)} />
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'WEEKLY' && touched.dayOfWeek && errors.dayOfWeek && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.dayOfWeek}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                        </Stack>
                      </Stack>
                    )}
                    {/* montly */}
                    {values.type === RecurrenceType[2] && (
                      <Stack direction={'column'} spacing={2}>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={values.dayOfWeek === null}
                                onChange={(e) => {
                                  const isChecked = e.target.checked;
                                  setFieldValue('dayOfWeek', isChecked ? null : []).then(() => {
                                    setFieldValue('interval', '');
                                  });
                                }}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label="Day"
                          />

                          <TextField
                            fullWidth
                            id="dayOfMonth"
                            disabled={values.dayOfWeek !== null}
                            placeholder="day"
                            value={values.type === 'MONTHLY' && values.dayOfWeek === null ? values.dayOfMonth : undefined}
                            onChange={handleChange}
                            error={
                              values.type === 'MONTHLY' && values.dayOfWeek === null && Boolean(touched.dayOfMonth && errors.dayOfMonth)
                            }
                            helperText={
                              (values.type === 'MONTHLY' && values.dayOfWeek === null && touched.dayOfMonth && errors.dayOfMonth) || ''
                            }
                          />
                          <Typography sx={{ width: '50%' }}>of every</Typography>
                          <TextField
                            fullWidth
                            disabled={values.dayOfWeek !== null}
                            id="interval"
                            placeholder="Month(s)"
                            value={values.type === 'MONTHLY' && values.dayOfWeek === null ? values.interval : null}
                            onChange={handleChange}
                            error={values.type === 'MONTHLY' && values.dayOfWeek === null && Boolean(touched.interval && errors.interval)}
                            helperText={
                              (values.type === 'MONTHLY' && values.dayOfWeek === null && touched.interval && errors.interval) || ''
                            }
                          />

                          <Typography sx={{ width: '50%' }}>(months)</Typography>
                        </Stack>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={values.dayOfWeek !== null}
                                onChange={(e) => {
                                  setFieldValue('dayOfWeek', e.target.checked ? [] : null);
                                  setFieldValue('dayOfMonth', '');
                                  setFieldValue('interval', '');
                                }}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label={'The'}
                          />
                          <Stack>
                            <Select
                              displayEmpty
                              sx={{ width: '130px' }}
                              id="weekOfMonth"
                              disabled={values.dayOfWeek === null}
                              {...getFieldProps('weekOfMonth')}
                              input={<OutlinedInput error={Boolean(touched.weekOfMonth && errors.weekOfMonth)} id="weekOfMonth" />}
                              onChange={(event: SelectChangeEvent<number>) => setFieldValue('weekOfMonth', event.target.value)}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Week</Typography>;
                                }

                                const selectedType = daysOfTheMonth.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {daysOfTheMonth.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'MONTHLY' && touched.weekOfMonth && errors.weekOfMonth && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.weekOfMonth}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                          <Stack>
                            <Select
                              displayEmpty
                              sx={{ width: '130px' }}
                              id="dayOfWeek"
                              disabled={values.dayOfWeek === null}
                              value={
                                values?.dayOfWeek && values?.dayOfWeek?.length > 0
                                  ? daysOfTheWeek.find((item) => item.id === (values?.dayOfWeek && values?.dayOfWeek[0]))?.id
                                  : undefined
                              }
                              input={<OutlinedInput error={Boolean(touched.dayOfWeek && errors.dayOfWeek)} id="dayOfWeek" />}
                              onChange={(event: SelectChangeEvent<string>) => setFieldValue('dayOfWeek', [event.target.value])}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Select day</Typography>;
                                }

                                const selectedType = daysOfTheWeek.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {daysOfTheWeek.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'MONTHLY' && values.dayOfWeek !== null && touched.dayOfWeek && errors.dayOfWeek && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.dayOfWeek}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                          <Typography sx={{ width: '60%' }}>of every</Typography>
                          <TextField
                            fullWidth
                            disabled={values.dayOfWeek === null}
                            id="interval"
                            placeholder="Month(s)"
                            value={values.type === 'MONTHLY' && values.dayOfWeek !== null ? values.interval : undefined}
                            onChange={handleChange}
                            error={values.type === 'MONTHLY' && values.dayOfWeek !== null && Boolean(touched.interval && errors.interval)}
                            helperText={
                              (values.type === 'MONTHLY' && values.dayOfWeek !== null && touched.interval && errors.interval) || ''
                            }
                          />

                          <Typography>(months)</Typography>
                        </Stack>
                      </Stack>
                    )}
                    {/* yearly */}
                    {values.type === RecurrenceType[3] && (
                      <Stack direction={'column'} spacing={2}>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                          <Typography sx={{ width: '30%' }}>Recur every</Typography>
                          <TextField
                            fullWidth
                            id="interval"
                            placeholder="Year(s)"
                            value={values.type === 'YEARLY' ? values.interval : null}
                            onChange={handleChange}
                            error={Boolean(touched.interval && errors.interval)}
                            helperText={(touched.interval && errors.interval) || ''}
                          />
                          <Typography sx={{ width: '50%' }}>years</Typography>
                        </Stack>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={values.dayOfWeek === null}
                                onChange={(e) => setFieldValue('dayOfWeek', e.target.checked ? null : [])}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label="On"
                          />
                          <Stack sx={{ ml: 4 }}>
                            <Select
                              displayEmpty
                              sx={{ width: '150px' }}
                              id="month"
                              disabled={values.dayOfWeek !== null}
                              {...getFieldProps('month')}
                              input={<OutlinedInput error={Boolean(touched.month && errors.month)} id="month" />}
                              onChange={(event: SelectChangeEvent<string>) => {
                                setFieldValue('month', event.target.value);
                                setFieldValue('weekOfMonth', null);
                              }}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Month</Typography>;
                                }

                                const selectedType = monthsOfYear.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {monthsOfYear.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'YEARLY' && values.dayOfWeek === null && touched.month && errors.month && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.month}
                                </FormHelperText>
                              )}{' '}
                            </Box>
                          </Stack>
                          <TextField
                            id="dayOfMonth"
                            sx={{ width: '300px' }}
                            disabled={values.dayOfWeek !== null}
                            placeholder="Day"
                            {...getFieldProps('dayOfMonth')}
                            error={Boolean(touched.dayOfMonth && errors.dayOfMonth)}
                            helperText={(touched.dayOfMonth && errors.dayOfMonth) || ' '}
                          />
                          <Typography sx={{ width: '50%' }}>(days)</Typography>
                        </Stack>
                        <Stack direction={'row'} gap={1} alignItems={'center'}>
                          <FormControlLabel
                            control={
                              <Radio
                                checked={values.dayOfWeek !== null}
                                onChange={(e) => {
                                  setFieldValue('dayOfWeek', e.target.checked ? [] : null);
                                  setFieldValue('dayOfMonth', '');
                                }}
                                inputProps={{ 'aria-label': 'controlled' }}
                              />
                            }
                            label={<Typography sx={{ width: '50px' }}>On the:</Typography>}
                          />

                          <Stack>
                            <Select
                              displayEmpty
                              sx={{ width: '150px' }}
                              id="weekOfMonth"
                              disabled={values.dayOfWeek === null}
                              {...getFieldProps('weekOfMonth')}
                              input={<OutlinedInput error={Boolean(touched.weekOfMonth && errors.weekOfMonth)} id="weekOfMonth" />}
                              onChange={(event: SelectChangeEvent<number>) => setFieldValue('weekOfMonth', event.target.value)}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Week</Typography>;
                                }

                                const selectedType = daysOfTheMonth.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {daysOfTheMonth.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'YEARLY' && touched.weekOfMonth && errors.weekOfMonth && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.weekOfMonth}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                          <Stack>
                            <Select
                              displayEmpty
                              fullWidth
                              id="dayOfWeek"
                              disabled={values.dayOfWeek === null}
                              value={
                                values?.dayOfWeek && values?.dayOfWeek?.length > 0
                                  ? daysOfTheWeek.find((item) => item.id === (values?.dayOfWeek && values?.dayOfWeek[0]))?.id
                                  : 'SUNDAY'
                              }
                              input={<OutlinedInput error={Boolean(touched.dayOfWeek && errors.dayOfWeek)} id="dayOfWeek" />}
                              onChange={(event: SelectChangeEvent<string>) => setFieldValue('dayOfWeek', [event.target.value])}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Select week</Typography>;
                                }

                                const selectedType = daysOfTheWeek.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {daysOfTheWeek.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'YEARLY' && values.dayOfWeek !== null && touched.dayOfWeek && errors.dayOfWeek && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.dayOfWeek}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                          <Typography>of</Typography>

                          <Stack>
                            <Select
                              displayEmpty
                              sx={{ width: '150px' }}
                              id="month"
                              disabled={values.dayOfWeek === null}
                              {...getFieldProps('month')}
                              input={<OutlinedInput error={Boolean(touched.month && errors.month)} id="month" />}
                              onChange={(event: SelectChangeEvent<string>) => setFieldValue('month', event.target.value)}
                              renderValue={(selected) => {
                                if (!selected) {
                                  return <Typography color="#9E9E9E">Month</Typography>;
                                }

                                const selectedType = monthsOfYear.filter((item) => item.id === selected);
                                return (
                                  <Typography variant="subtitle2">
                                    {selectedType?.length > 0 ? selectedType[0].label : undefined}
                                  </Typography>
                                );
                              }}
                            >
                              {monthsOfYear.map((column) => (
                                <MenuItem key={column.id} value={column.id}>
                                  <ListItemText primary={column.label} />
                                </MenuItem>
                              ))}
                            </Select>
                            <Box sx={{ minHeight: '20px' }}>
                              {values.type === 'YEARLY' && values.dayOfWeek !== null && touched.month && errors.month && (
                                <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                                  {errors.month}
                                </FormHelperText>
                              )}
                            </Box>
                          </Stack>
                        </Stack>
                      </Stack>
                    )}
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <InputLabel htmlFor="startingDate">Starting Date*</InputLabel>
                      <DatePicker
                        minDate={new Date()}
                        value={values.startDate ? new Date(values.startDate) : undefined}
                        onChange={(newValue: Date | null) => {
                          if (newValue) {
                            setFieldValue('startDate', newValue);
                          }
                        }}
                        format="MM/dd/yyyy"
                        slotProps={{
                          textField: {
                            placeholder: 'Select Date',
                            error: Boolean(touched.startDate && errors.startDate),
                            helperText: touched.startDate && errors.startDate ? String(errors.startDate) : undefined
                          }
                        }}
                      />
                    </LocalizationProvider>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                      <InputLabel htmlFor="endingDate">Ending Date*</InputLabel>
                      <DatePicker
                        minDate={new Date()}
                        value={values.endDate ? new Date(values.endDate) : undefined}
                        format="MM/dd/yyyy"
                        onChange={(newValue: Date | null) => {
                          if (newValue) {
                            setFieldValue('endDate', newValue);
                          }
                        }}
                        slotProps={{
                          textField: {
                            placeholder: 'Select Date',
                            error: Boolean(touched.endDate && errors.endDate),
                            helperText: touched.endDate && errors.endDate ? String(errors.endDate) : undefined
                          }
                        }}
                      />
                    </LocalizationProvider>
                    {/* {error && <p style={{ color: 'red' }}>{error}</p>} */}
                  </Grid>
                  {/* <Grid item xs={12}>
                    <Stack spacing={1}>
                      <FormControl>
                        <RadioGroup
                          row
                          aria-label="pattern"
                          value={formik.values.recurrence.type}
                          onChange={formik.handleChange}
                          name="pattern"
                          id="pattern"
                        >
                          <FormControlLabel
                            value="end_by"
                            control={<Radio sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }} />}
                            label="End By"
                          />
                          <FormControlLabel
                            value="end_after"
                            control={<Radio sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }} />}
                            label="End After"
                          />
                          <FormControlLabel
                            value="no_end"
                            control={<Radio sx={{ color: 'primary.main', '&.Mui-checked': { color: 'primary.main' } }} />}
                            label="No end date"
                          />
                        </RadioGroup>
                      </FormControl>
                      {formik.errors?.recurrence?.type && (
                        <FormHelperText error id="standard-weight-helper-text-name-login">
                          {formik.errors?.recurrence?.type}
                        </FormHelperText>
                      )} 
                    </Stack>
                  </Grid> */}
                  {/* <Grid item xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="occurrences">Occurences</InputLabel>
                      <TextField
                        fullWidth
                        id="occurrences"
                        placeholder="Enter Occurences"
                        {...getFieldProps('occurrences')}
                        error={Boolean(touched.occurrences && errors.occurrences)}
                        helperText={touched.occurrences && errors.occurrences}
                      />
                    </Stack>
                  </Grid> */}
                </Grid>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {action == 'Edit' && (
                  <Tooltip placement="top" title="Delete Holiday">
                    <IconButton color="error" onClick={() => setOpenAlert(true)} size="large">
                      <Trash variant="Bold" />
                    </IconButton>
                  </Tooltip>
                )}
              </Grid>
              <Grid item>
                <Stack alignItems="center" direction="row" spacing={2}>
                  <Button
                    color="error"
                    onClick={() => {
                      closeModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <LoadingButton
                    fullWidth
                    disabled={isSubmitting || CreateEvent.isPending || EditEvent.isPending}
                    loading={isSubmitting || CreateEvent.isPending || EditEvent.isPending}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {action == FormActions.EDIT ? 'Update' : ''}
                    {action !== FormActions.EDIT ? 'Add' : ''}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
      {action == 'Edit' && event && (
        <AlertDeleteModal
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${event?.description}?`}
          open={openAlert}
          subText={'You cannot undo this action. All settings associated with this event will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};

export default EventForm;
