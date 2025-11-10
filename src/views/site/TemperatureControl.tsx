import React, { useState } from 'react';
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
  Box,
  Grid,
  Button,
  Autocomplete,
  Checkbox,
  Chip,
  Modal,
  IconButton
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useTheme } from '@mui/material';
import {
  OccupiedHours,
  TemperatureData,
  ScheduleTableProps,
  Schedule,
  ScheduleModalProps,
  TemperatureControlProps
} from 'types/temperature';
import { ThemeMode } from 'types/config';
import * as Yup from 'yup';
import { dlc2Template, dlc1Template } from 'types/temperature';
import { v4 as uuidv4 } from 'uuid';
import { dlc1ValidationSchema } from './dlc1_validation';
import { dlc2ValidationSchema } from './dlc2_validation';
import { useEditUnitSetting } from 'hooks/unit-setting/unit-setting';
import { enqueueSnackbar } from 'notistack';
import { DLC_TYPE } from 'types/common';

function ScheduleModal({ day, addSchedule, closeModal, schedule, editIndex, editMode }: ScheduleModalProps) {
  const validationSchema = Yup.object().shape({
    description: Yup.string().required('Description is required'),
    start_time: Yup.string().required('Start time is required'),
    end_time: Yup.string()
      .required('End time is required')
      .test('is-greater', 'End time must be later than start time', function (value) {
        const { start_time } = this.parent;
        return start_time && value ? start_time < value : true;
      }),
    temp: Yup.number().required('Temperature is required').typeError('Temperature must be a number')
  });

  // initial values for add schedule modal
  const initialValues = schedule || {
    description: '',
    start_time: '00:00',
    end_time: '00:00',
    temp: ''
  };

  const handleSave = (values: Schedule, { resetForm }: { resetForm: () => void }) => {
    addSchedule(day, values, editIndex);
    closeModal(day);
    resetForm();
  };

  // custom validation function to collect errors and pass them to Formik
  const validate = (values: any) => {
    const errors: Record<string, string> = {};
    try {
      validationSchema.validateSync(values, { abortEarly: false });
    } catch (validationErrors) {
      if (validationErrors instanceof Yup.ValidationError) {
        validationErrors.inner.forEach((error: Yup.ValidationError) => {
          if (error.path) {
            errors[error.path] = error.message;
          }
        });
      }
    }
    return errors;
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSave}
      validateOnBlur={true}
      validateOnChange={false}
      validate={validate}
    >
      {({ values, handleChange, handleSubmit, errors, touched }) => (
        <Modal
          open={true}
          onClose={() => closeModal(day)}
          aria-labelledby="schedule-modal"
          aria-describedby="add-temprature-intervals"
          hideBackdrop={true}
          sx={{
            animation: 'fadeIn 0.3s ease-in-out'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: { xs: '90%', sm: '80%', md: 750 },
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 4
            }}
          >
            <Grid container spacing={2} justifyContent="space-between">
              <Grid item xs={12}>
                <h3>Temperature interval for {day}</h3>
              </Grid>
            </Grid>
            <Grid container spacing={2} justifyContent="space-between">
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  label="Name"
                  margin="normal"
                  fullWidth
                  name="description"
                  value={values.description}
                  onChange={handleChange}
                  error={touched.description && Boolean(errors.description)}
                />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <TextField
                  label="Start Time"
                  fullWidth
                  type="time"
                  margin="normal"
                  name="start_time"
                  value={values.start_time}
                  onChange={handleChange}
                  error={touched.start_time && Boolean(errors.start_time)}
                />
              </Grid>
              <Grid item xs={6} sm={4} md={2}>
                <TextField
                  label="End Time"
                  fullWidth
                  type="time"
                  margin="normal"
                  name="end_time"
                  value={values.end_time}
                  onChange={handleChange}
                  error={touched.end_time && Boolean(errors.end_time)}
                />
                <Typography sx={{ color: 'red' }}>{errors.end_time}</Typography>
              </Grid>
              <Grid item xs={12} sm={4} md={2}>
                <TextField
                  label="Set Temp."
                  fullWidth
                  margin="normal"
                  name="temp"
                  value={values.temp}
                  onChange={handleChange}
                  error={touched.temp && Boolean(errors.temp)}
                />
              </Grid>
            </Grid>

            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button variant="outlined" onClick={() => closeModal(day)}>
                Cancel
              </Button>
              <Button variant="contained" color="primary" onClick={() => handleSubmit()}>
                {editMode ? 'Update' : 'Save'}
              </Button>
            </Box>
          </Box>
        </Modal>
      )}
    </Formik>
  );
}

function ScheduleTable({ data, setFieldValue, siteData, setPatchObj, values, updateUnitsToPatchObj, errors }: ScheduleTableProps) {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const daysOfWeek: Array<keyof OccupiedHours> = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const [hoveredItem, setHoveredItem] = useState<{ day: keyof OccupiedHours; index: number } | null>(null);
  const [tempIntervalAdded, setTempIntervalAdded] = useState<{ [key in keyof OccupiedHours]?: boolean }>({});
  const [isScheduleReset, setIsScheduleReset] = useState<{ [key in keyof OccupiedHours]?: boolean }>({});

  // remove specific schedule from formik state and patchObj
  const handleDelete = (index: number, day: keyof OccupiedHours) => {
    const updatedSchedules = data[day].schedule.filter((_, i) => i !== index);
    setFieldValue(`occupiedHours.${day}.schedule`, updatedSchedules);

    if (updatedSchedules.length === 0) {
      setTempIntervalAdded((prevState) => ({ ...prevState, [day]: false }));
    }

    setPatchObj((prevPatchObj: any) => {
      return prevPatchObj.map((unit: any) => {
        const updatedUnit = { ...unit };
        updatedUnit.data.occ_hours[day].schedule = updatedSchedules;
        return updatedUnit;
      });
    });
  };

  const openModal = (day: keyof OccupiedHours) => {
    setFieldValue(`occupiedHours.${day}.showModal`, true);
  };

  const closeModal = (day: keyof OccupiedHours) => {
    setFieldValue(`occupiedHours.${day}.showModal`, false);
    setFieldValue(`occupiedHours.${day}.editMode`, false);
    setFieldValue(`occupiedHours.${day}.selectedSchedule`, null);
    setFieldValue(`occupiedHours.${day}.editIndex`, undefined);
  };

  const isOverlapping = (newSchedule: any, existingSchedules: any) => {
    const newStart = newSchedule.start_time;
    const newEnd = newSchedule.end_time;

    return existingSchedules.some((schedule: any) => {
      const existingStart = schedule.start_time;
      const existingEnd = schedule.end_time;

      // check if the new schedule overlaps with the existing one
      return newStart < existingEnd && newEnd > existingStart;
    });
  };

  const addSchedule = (day: keyof OccupiedHours, schedule: Schedule, editIndex?: number) => {
    const currentSchedules = data[day]?.schedule ?? [];

    // check for overlap if the start_time or end_time is being updated and when a single unit is selected
    if (
      editIndex === undefined ||
      schedule.start_time !== currentSchedules[editIndex]?.start_time ||
      schedule.end_time !== currentSchedules[editIndex]?.end_time
    ) {
      if (isOverlapping(schedule, currentSchedules)) {
        enqueueSnackbar('The schedule overlaps with an existing one', { variant: 'error' });
        return;
      }
    }

    if (values.selectedUnits.length > 1 && !isScheduleReset[day]) {
      // reset the schedule in Formik's state
      setFieldValue(`occupiedHours.${day}.schedule`, []);
      setIsScheduleReset((prevState) => ({ ...prevState, [day]: true }));

      // reset the schedule in patchObj
      setPatchObj((prevPatchObj: any) => {
        return prevPatchObj.map((unit: any) => {
          const updatedUnit = { ...unit };
          updatedUnit.data.occ_hours[day].schedule = []; // Reset the schedule
          return updatedUnit;
        });
      });

      // Reset start_time and end_time in patchObj if needed
      updateUnitsToPatchObj('start_time', '', day);
      updateUnitsToPatchObj('end_time', '', day);
    }

    if (editIndex !== undefined) {
      const updatedSchedules = currentSchedules.map((item, index) => (index === editIndex ? schedule : item));
      setFieldValue(`occupiedHours.${day}.schedule`, updatedSchedules);

      // Update the specific schedule in patchObj
      setPatchObj((prevPatchObj: any) => {
        return prevPatchObj.map((unit: any) => {
          const updatedUnit = { ...unit };
          updatedUnit.data.occ_hours[day].schedule[editIndex] = schedule;
          return updatedUnit;
        });
      });
    } else {
      // Check if the schedule already exists before adding it
      const scheduleExists =
        currentSchedules?.some(
          (item) =>
            item?.description === schedule?.description &&
            item?.start_time === schedule?.start_time &&
            item?.end_time === schedule?.end_time
        ) ?? false;

      if (!scheduleExists) {
        const newSchedules = [...currentSchedules, schedule];
        setFieldValue(`occupiedHours.${day}.schedule`, newSchedules);
        setTempIntervalAdded((prevState) => ({ ...prevState, [day]: true }));

        // Add the new schedule to patchObj
        setPatchObj((prevPatchObj: any) => {
          return prevPatchObj.map((unit: any) => {
            const updatedUnit = { ...unit };
            updatedUnit.data.occ_hours[day].schedule = newSchedules;
            return updatedUnit;
          });
        });
      }
    }
    closeModal(day);
  };

  const handleChange = (day: keyof OccupiedHours, field: 'start_time' | 'end_time', value: string) => {
    // Reset the schedule in patchObj if more than one unit selected
    setFieldValue(`occupiedHours.${day}.schedule`, []);

    setPatchObj((prevPatchObj: any) => {
      return prevPatchObj.map((unit: any) => {
        const updatedUnit = { ...unit };

        if (siteData.isDlc2) {
          updatedUnit.data.occ_hours[day].schedule = [];
        }
        return updatedUnit;
      });
    });

    // Update the start_time or end_time
    setFieldValue(`occupiedHours.${day}.${field}`, value);
    updateUnitsToPatchObj(field, value, day);
  };

  const handleEdit = (index: number, day: keyof OccupiedHours) => {
    const selectedSchedule = data[day].schedule[index];
    setFieldValue(`occupiedHours.${day}.showModal`, true);
    setFieldValue(`occupiedHours.${day}.editIndex`, index);
    setFieldValue(`occupiedHours.${day}.editMode`, true);
    setFieldValue(`occupiedHours.${day}.selectedSchedule`, selectedSchedule);
  };

  return (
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
                  value={data[day].start_time}
                  onChange={(e) => handleChange(day, 'start_time', e.target.value)}
                  variant="outlined"
                  size="small"
                  disabled={tempIntervalAdded[day] || data[day].schedule.length > 0}
                  error={Boolean(errors?.[day]?.start_time)}
                  helperText={errors?.[day]?.start_time}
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
                  value={data[day].end_time}
                  onChange={(e) => handleChange(day, 'end_time', e.target.value)}
                  variant="outlined"
                  size="small"
                  disabled={tempIntervalAdded[day] || data[day].schedule.length > 0}
                  error={Boolean(errors?.[day]?.end_time)}
                  helperText={errors?.[day]?.end_time}
                />
              </TableCell>
            ))}
          </TableRow>
          {siteData.isDlc2 == true ? (
            <TableRow>
              <TableCell align="center"></TableCell>
              {daysOfWeek.map((day) => (
                <TableCell align="center" sx={{ verticalAlign: 'top' }} key={day}>
                  {data[day].schedule.map((schedule, index) => (
                    <Box
                      sx={{ marginBottom: 1, position: 'relative' }}
                      key={index}
                      onMouseEnter={() => setHoveredItem({ day, index })}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          position: 'relative',
                          filter: hoveredItem && hoveredItem.day === day && hoveredItem.index === index ? 'blur(5px)' : 'none',
                          border: mode === ThemeMode.LIGHT ? '1px solid rgb(100,165,190)' : '1px solid rgb(40,121, 132)',
                          borderRadius: '10px',
                          transition: 'filter 0.2s'
                        }}
                      >
                        <Typography
                          sx={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: '4px',
                            padding: '4px 8px'
                          }}
                        >
                          {schedule.description}
                        </Typography>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            mb: 1,
                            width: '100px',
                            position: 'relative'
                          }}
                        >
                          <TextField
                            type="time"
                            value={schedule.start_time}
                            variant="outlined"
                            size="small"
                            InputProps={{ style: { textAlign: 'center' } }}
                            sx={{ input: { textAlign: 'center' }, width: '100%' }}
                          />
                        </Box>
                        <Box
                          sx={{
                            display: 'flex'
                          }}
                        >
                          <Typography
                            sx={{
                              justifyContent: 'center',
                              backgroundColor: 'rgb(23,119,190)',
                              color: 'white',
                              alignItems: 'center',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              mb: 1
                            }}
                          >
                            {schedule.temp} F
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            width: '100px',
                            position: 'relative'
                          }}
                        >
                          <TextField
                            type="time"
                            value={schedule.end_time}
                            variant="outlined"
                            size="small"
                            InputProps={{ style: { textAlign: 'center' } }}
                            sx={{ input: { textAlign: 'center' }, width: '100%' }}
                          />
                        </Box>
                      </Box>

                      {hoveredItem && hoveredItem.day === day && hoveredItem.index === index && (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 2,
                            display: 'flex',
                            gap: 1
                          }}
                        >
                          <IconButton
                            sx={{
                              color: 'red'
                            }}
                            onClick={() => handleDelete(index, day)}
                          >
                            <DeleteIcon />
                          </IconButton>
                          <IconButton
                            sx={{
                              color: 'red'
                            }}
                            onClick={() => handleEdit(index, day)}
                          >
                            <EditIcon />
                          </IconButton>
                        </Box>
                      )}
                    </Box>
                  ))}
                  <Button
                    variant="outlined"
                    onClick={() => openModal(day)}
                    disabled={data[day].start_time !== '' || data[day].end_time !== ''}
                  >
                    Temp Interval +
                  </Button>
                  {data[day].showModal && (
                    <ScheduleModal
                      day={day}
                      addSchedule={addSchedule}
                      closeModal={closeModal}
                      schedule={data[day].selectedSchedule}
                      editIndex={data[day].editIndex}
                      editMode={data[day].editMode}
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          ) : (
            <></>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

const TemperatureControl = ({ rawUnitData, siteData }: TemperatureControlProps) => {
  const [patchObj, setPatchObj] = useState<Record<string, any>>({});
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const UpdateSettings = useEditUnitSetting();

  const theme = useTheme();
  const mode = theme.palette.mode;

  const initialValues: TemperatureData = {
    occ_ideal: 70,
    occ_high: 72,
    occ_low: 68,
    un_occ_ideal: 78,
    un_occ_high: 80,
    heat_occ_ideal: 68,
    heat_unocc_ideal: 66,
    heat_cool: 'auto',
    fan_mode: 'auto',
    fanOperation: 'auto',
    recircRunLoop: '05/30',
    ppm_on: 1200,
    ppm_off: 1200,
    occupiedHours: {
      monday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      tuesday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      wednesday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      thursday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      friday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      saturday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      },
      sunday: {
        start_time: '05:00',
        end_time: '23:00',
        schedule: [],
        showModal: false,
        isModified: false,
        selectedSchedule: null,
        editIndex: undefined
      }
    },
    selectedUnits: []
  };

  // function to scroll to the first error field in the form
  const handleScrollToError = (errors: any) => {
    const errorFields = Object.keys(errors);

    if (errorFields.length > 0) {
      const errorElement = document.querySelector(`[name="${errorFields[0]}"]`);
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  // function to map selected units to the patch object
  const mapUnitsToPatchObj = (selectedUnits: any) => {
    return selectedUnits?.map((unit: any) => {
      // const mappedObject = JSON.parse(JSON.stringify(dlc2Template));
      const mappedObject = JSON.parse(JSON.stringify(siteData?.dlcType == DLC_TYPE.DLC2 ? dlc2Template : dlc1Template));

      mappedObject.txId = uuidv4();
      mappedObject.data.unit_number = Number(unit.unit);

      if (siteData?.dlcType == DLC_TYPE.DLC2) {
        //occupied hours
        mappedObject.data.occ_hours.monday.start_time = unit.occHours.monday?.start_time;
        mappedObject.data.occ_hours.monday.end_time = unit.occHours.monday?.end_time;
        mappedObject.data.occ_hours.monday.schedule = unit.occHours.monday?.schedule;
        mappedObject.data.occ_hours.tuesday.start_time = unit.occHours.tuesday?.start_time;
        mappedObject.data.occ_hours.tuesday.end_time = unit.occHours.tuesday?.end_time;
        mappedObject.data.occ_hours.tuesday.schedule = unit.occHours.tuesday?.schedule;
        mappedObject.data.occ_hours.wednesday.start_time = unit.occHours.wednesday?.start_time;
        mappedObject.data.occ_hours.wednesday.end_time = unit.occHours.wednesday?.end_time;
        mappedObject.data.occ_hours.wednesday.schedule = unit.occHours.wednesday?.schedule;
        mappedObject.data.occ_hours.thursday.start_time = unit.occHours.thursday?.start_time;
        mappedObject.data.occ_hours.thursday.end_time = unit.occHours.thursday?.end_time;
        mappedObject.data.occ_hours.thursday.schedule = unit.occHours.thursday?.schedule;
        mappedObject.data.occ_hours.friday.start_time = unit.occHours.friday?.start_time;
        mappedObject.data.occ_hours.friday.end_time = unit.occHours.friday?.end_time;
        mappedObject.data.occ_hours.friday.schedule = unit.occHours.friday?.schedule;
        mappedObject.data.occ_hours.saturday.start_time = unit.occHours.saturday?.start_time;
        mappedObject.data.occ_hours.saturday.end_time = unit.occHours.saturday?.end_time;
        mappedObject.data.occ_hours.saturday.schedule = unit.occHours.saturday?.schedule;
        mappedObject.data.occ_hours.sunday.start_time = unit.occHours.sunday?.start_time;
        mappedObject.data.occ_hours.sunday.end_time = unit.occHours.sunday?.end_time;
        mappedObject.data.occ_hours.sunday.schedule = unit.occHours.sunday?.schedule;

        // fan operation
        mappedObject.data.heat_cool.mode = unit.unitSetting.heat_cool?.mode;
        mappedObject.data.heat_cool.hysterisis = unit.unitSetting.heat_cool?.hysterisis;
        mappedObject.data.heat_cool.switch_delta = unit.unitSetting.heat_cool?.switch_delta;
        mappedObject.data.heat_cool.heat_hi_limit = unit.unitSetting.heat_cool?.heat_hi_limit;
        mappedObject.data.heat_cool.cool_low_limit = unit.unitSetting.heat_cool?.cool_low_limit;
        mappedObject.data.heat_cool.min_switch_time = unit.unitSetting.heat_cool?.min_switch_time;

        mappedObject.data.fresh_air.mode = unit.unitSetting.fresh_air.mode;
        mappedObject.data.fresh_air.recirculation_minutes_on = unit.unitSetting.fresh_air?.recirculation_minutes_on;
        mappedObject.data.fresh_air.refresh_period = unit.unitSetting.fresh_air?.refresh_period;

        mappedObject.data.fan_mode = unit.unitSetting?.fan_mode;

        // temperature settings
        mappedObject.data.temperature_settings.cool.occ_low = unit.unitSetting?.temperature_settings?.cool?.occ_low;
        mappedObject.data.temperature_settings.cool.occ_ideal = unit.unitSetting?.temperature_settings?.cool?.occ_ideal;
        mappedObject.data.temperature_settings.cool.occ_high = unit.unitSetting?.temperature_settings?.cool?.occ_high;
        mappedObject.data.temperature_settings.cool.un_occ_ideal = unit.unitSetting?.temperature_settings?.cool?.un_occ_ideal;
        mappedObject.data.temperature_settings.cool.un_occ_high = unit.unitSetting?.temperature_settings?.cool?.un_occ_high;
        mappedObject.data.temperature_settings.cool.precool_occ_time = unit.unitSetting?.temperature_settings?.cool?.precool_occ_time;
        mappedObject.data.temperature_settings.cool.precool_peak_time = unit.unitSetting?.temperature_settings?.cool?.precool_peak_time;
        mappedObject.data.temperature_settings.cool.precool_peak = unit.unitSetting?.temperature_settings?.cool?.precool_peak;
        mappedObject.data.temperature_settings.cool.zone_priority = unit.unitSetting?.temperature_settings?.cool?.zone_priority;
        mappedObject.data.temperature_settings.cool.optimal_precool_start =
          unit.unitSetting?.temperature_settings?.cool?.optimal_precool_start;

        mappedObject.data.temperature_settings.warm.occ_ideal = unit.unitSetting.temperature_settings.warm?.occ_ideal;
        mappedObject.data.temperature_settings.warm.un_occ_ideal = unit.unitSetting.temperature_settings.warm?.un_occ_ideal;
        mappedObject.data.temperature_settings.warm.preheat_time = unit.unitSetting.temperature_settings.warm?.preheat_time;
        mappedObject.data.temperature_settings.warm.optimal_preheat_start =
          unit.unitSetting.temperature_settings.warm?.optimal_preheat_start;
      }
      if (siteData?.dlcType !== DLC_TYPE.DLC2) {
        mappedObject.data.zones.occ_ctl = unit.unitSetting?.temperature_settings?.cool?.occ_low;
        mappedObject.data.zones.occ_cti = unit.unitSetting?.temperature_settings?.cool?.occ_ideal;
        mappedObject.data.zones.occ_cth = unit.unitSetting?.temperature_settings?.cool?.occ_high;
        mappedObject.data.zones.uocc_cti = unit.unitSetting?.temperature_settings?.cool?.un_occ_ideal;
        mappedObject.data.zones.uocc_cth = unit.unitSetting?.temperature_settings?.cool?.un_occ_high;
        mappedObject.data.zones.occ_wti = unit.unitSetting?.temperature_settings?.warm?.occ_ideal;
        mappedObject.data.zones.uocc_wti = unit.unitSetting?.temperature_settings?.warm?.un_occ_ideal;

        // in dlc1 heat_cool_mode = heat_cool.mode
        mappedObject.data.zones.heat_cool_mode = unit.unitSetting.heat_cool?.mode;
        mappedObject.data.zones.controlMode = unit.unitSetting.heat_cool?.controlMode;

        //fan mode
        mappedObject.data.acunits.fan_mode_id = unit.unitSetting?.fan_mode_id;

        // fresh air
        mappedObject.data.acunits.recirc = unit.unitSetting.fresh_air?.mode;
        mappedObject.data.acunits.recircPeriod = unit.unitSetting.fresh_air?.refresh_period;
        mappedObject.data.acunits.recirc_minutes = unit.unitSetting.fresh_air?.recirculation_minutes_on;
        mappedObject.data.acunits.ppm_on = unit.unitSetting.fresh_air?.ppm_on;
        mappedObject.data.acunits.ppm_off = unit.unitSetting.fresh_air?.ppm_off;

        //work_week
        mappedObject.data.work_week.mo_start = unit.occHours.monday?.start_time ?? '';
        mappedObject.data.work_week.mo_end = unit.occHours.monday?.end_time ?? '';
        mappedObject.data.work_week.tu_start = unit.occHours.tuesday?.start_time ?? '';
        mappedObject.data.work_week.tu_end = unit.occHours.tuesday?.end_time ?? '';
        mappedObject.data.work_week.we_start = unit.occHours.wednesday?.start_time ?? '';
        mappedObject.data.work_week.we_end = unit.occHours.wednesday?.end_time ?? '';
        mappedObject.data.work_week.th_start = unit.occHours.thursday?.start_time ?? '';
        mappedObject.data.work_week.th_end = unit.occHours.thursday?.end_time ?? '';
        mappedObject.data.work_week.fr_start = unit.occHours.friday?.start_time ?? '';
        mappedObject.data.work_week.fr_end = unit.occHours.friday?.end_time ?? '';
        mappedObject.data.work_week.sa_start = unit.occHours.saturday?.start_time ?? '';
        mappedObject.data.work_week.sa_end = unit.occHours.saturday?.end_time ?? '';
        mappedObject.data.work_week.su_start = unit.occHours.sunday?.start_time ?? '';
        mappedObject.data.work_week.su_end = unit.occHours.sunday?.end_time ?? '';
      }
      return mappedObject;
    });
  };

  // function to update the patch object with changes
  const updateUnitsToPatchObj = (changedField: any, newValue: any, day: null) => {
    setPatchObj((prevPatchObj) =>
      prevPatchObj.map((unit: any) => {
        const updatedUnit = { ...unit };

        switch (changedField) {
          case 'occ_low':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.cool.occ_low = Number(newValue);
            } else {
              updatedUnit.data.zones.occ_ctl = Number(newValue);
            }
            break;
          case 'occ_ideal':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.cool.occ_ideal = Number(newValue);
            } else {
              updatedUnit.data.zones.occ_cti = Number(newValue);
            }
            break;
          case 'occ_high':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.cool.occ_high = Number(newValue);
            } else {
              updatedUnit.data.zones.occ_cth = Number(newValue);
            }
            break;
          case 'un_occ_ideal':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.cool.un_occ_ideal = Number(newValue);
            } else {
              updatedUnit.data.zones.uocc_cti = Number(newValue);
            }
            break;
          case 'un_occ_high':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.cool.un_occ_high = Number(newValue);
            } else {
              updatedUnit.data.zones.uocc_cth = Number(newValue);
            }
            break;
          case 'heat_occ_ideal':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.warm.occ_ideal = Number(newValue);
            } else {
              updatedUnit.data.zones.occ_wti = Number(newValue);
            }
            break;
          case 'heat_unocc_ideal':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.temperature_settings.warm.un_occ_ideal = Number(newValue);
            } else {
              updatedUnit.data.zones.uocc_wti = Number(newValue);
            }
            break;
          case 'heat_cool':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.heat_cool.mode = newValue;
            } else {
              updatedUnit.data.zones.controlMode = newValue;
              if (newValue === 'COOL') {
                updatedUnit.data.zones.heat_cool_mode = 'COOL';
              } else if (newValue === 'HEAT') {
                updatedUnit.data.zones.heat_cool_mode = 'HEAT';
              } else if (newValue === 'AUTO') {
                updatedUnit.data.zones.heat_cool_mode = 'COOL';
              } else if (newValue === 'BYPASS') {
                updatedUnit.data.zones.heat_cool_mode = 'COOL';
              }
            }
            break;
          case 'fan_mode':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.fan_mode = newValue;
            } else if (siteData?.dlcType == DLC_TYPE.DLC1) {
              updatedUnit.data.acunits.fan_mode_id = Number(newValue);
            }
            break;
          case 'fanOperation':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.fresh_air.mode = newValue;
            } else if (siteData?.dlcType == DLC_TYPE.DLC1) {
              updatedUnit.data.acunits.recirc = newValue;
            }
            break;
          case 'ppm_on':
            if (siteData?.dlcType == DLC_TYPE.DLC1) {
              updatedUnit.data.acunits.ppm_on = Number(newValue);
            }
            break;
          case 'ppm_off':
            if (siteData?.dlcType == DLC_TYPE.DLC1) {
              updatedUnit.data.acunits.ppm_off = Number(newValue);
            }
            break;
          case 'recircRunLoop':
            if (siteData?.dlcType == DLC_TYPE.DLC2) {
              updatedUnit.data.fresh_air.recirculation_minutes_on = Number(newValue.minutesOn) || '';
              updatedUnit.data.fresh_air.refresh_period = Number(newValue.refreshPeriod) || '';
            } else if (siteData?.dlcType == DLC_TYPE.DLC1) {
              updatedUnit.data.acunits.recirc_minutes = Number(newValue.minutesOn) || '';
              updatedUnit.data.acunits.recircPeriod = Number(newValue.refreshPeriod) || '';
            }
            break;
          case 'end_time':
          case 'start_time':
            if (siteData?.dlcType == DLC_TYPE.DLC2 && day) {
              // Handle dlc2 case where `occ_hours` exists
              updatedUnit.data.occ_hours[day][changedField] = newValue;
            } else if (siteData?.dlcType == DLC_TYPE.DLC1 && day) {
              // Handle dlc1 case where `work_week` fields are updated
              const dayKey = (day as string).slice(0, 2);
              updatedUnit.data.work_week[`${dayKey}_${changedField === 'start_time' ? 'start' : 'end'}`] = newValue;
            }
            break;
          default:
            break;
        }

        return updatedUnit;
      })
    );
  };

  const handleSaveHook = () => {
    UpdateSettings.mutateAsync({
      hostName: siteData?.hostName as string,
      payload: { settings: patchObj }
    });
  };

  const handleSave = (values: TemperatureData) => {
    if (values.selectedUnits.length === 1) {
      const selectedUnit = rawUnitData.find((unit: any) => unit.unit === values.selectedUnits[0].unit);
      if (selectedUnit) {
        const coolOccIdeal = Number(values.occ_ideal);
        const warmOccIdeal = Number(values.heat_occ_ideal);
        const hysterisis = Number(selectedUnit.unitSetting?.heat_cool?.hysterisis) || 0;
        const switchDelta = Number(selectedUnit.unitSetting?.heat_cool?.switch_delta) || 0;
        const minDiff = 2 * hysterisis + switchDelta;
        if (!isNaN(coolOccIdeal) && !isNaN(warmOccIdeal) && coolOccIdeal - warmOccIdeal <= minDiff) {
          enqueueSnackbar(
            'Difference between Cool occ ideal and warm occ ideal should be greater than 2x of hysterisis plus Heat/Cool difference.',
            { variant: 'error' }
          );
          return;
        }
      }
    }
    if (values.selectedUnits.length > 1) {
      setConfirmationOpen(true);
    } else {
      handleSaveHook();
    }
  };

  // handle confirmation to apply settings to all selected units
  const handleConfirmApply = () => {
    handleSaveHook();
    setConfirmationOpen(false);
  };

  // handle cancellation of the apply action
  const handleCancelApply = () => {
    setConfirmationOpen(false);
  };

  const handleFieldChange = (field: any, value: any, setFieldValue: any) => {
    setFieldValue(field, value);
    updateUnitsToPatchObj(field, value, null);
  };

  // common styles
  const styles = {
    commonButtonStyles: {
      width: '100px',
      borderRadius: '8px'
    },

    returnBgColor: (): string => {
      if (mode === ThemeMode.LIGHT) {
        return 'rgba(0, 0, 0, 0.1)';
      }
      if (mode === ThemeMode.DARK) {
        return 'rgba(255, 255, 255, 0.1)';
      }
      return '';
    },

    returnTxtColor: (): string => {
      if (mode === ThemeMode.LIGHT) {
        return 'black';
      }
      if (mode === ThemeMode.DARK) {
        return 'white';
      }
      return '';
    },

    typography: {
      marginBottom: 2,
      marginTop: 1
    },

    typographyError: {
      color: 'red'
    },

    commonInputStyle: {
      textAlign: 'center',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '1rem'
    }
  };

  const formatTime = (time: any) => {
    if (time?.length === 4) {
      return `0${time}`;
    }
    return time;
  };

  const handleUnitChange = (newValue: any, setFieldValue: any, resetForm: any, validateForm: any) => {
    setPatchObj(mapUnitsToPatchObj(newValue));
    if (newValue.length === 0) {
      resetForm();
    } else if (newValue.length === 1) {
      rawUnitData?.forEach((unit: any) => {
        if (unit.unit === newValue[0].unit) {
          // if value is a single digit, prefix it with '0'
          const recirculationMinutesOn = unit.unitSetting.fresh_air?.recirculation_minutes_on;
          const refreshPeriod = unit.unitSetting.fresh_air?.refresh_period;
          const formattedRecirculationMinutesOn =
            recirculationMinutesOn?.length === 1 ? `0${recirculationMinutesOn}` : recirculationMinutesOn;
          const formattedRefreshPeriod = refreshPeriod?.length === 1 ? `0${refreshPeriod}` : refreshPeriod;

          setFieldValue('occ_low', unit.unitSetting?.temperature_settings?.cool.occ_low ?? '');
          setFieldValue('occ_high', unit.unitSetting?.temperature_settings?.cool.occ_high ?? '');
          setFieldValue('occ_ideal', unit.unitSetting?.temperature_settings?.cool.occ_ideal ?? '');
          setFieldValue('un_occ_ideal', unit.unitSetting?.temperature_settings?.cool.un_occ_ideal ?? '');
          setFieldValue('un_occ_high', unit.unitSetting?.temperature_settings?.cool.un_occ_high ?? '');
          setFieldValue('heat_occ_ideal', unit.unitSetting?.temperature_settings?.warm.occ_ideal ?? '');
          setFieldValue('heat_unocc_ideal', unit.unitSetting?.temperature_settings?.warm.un_occ_ideal ?? '');
          setFieldValue(
            'heat_cool',
            siteData?.dlcType == DLC_TYPE.DLC2 ? unit.unitSetting?.heat_cool?.mode : unit.unitSetting?.heat_cool?.controlMode
          );
          setFieldValue('fan_mode', siteData?.dlcType == DLC_TYPE.DLC2 ? unit.unitSetting?.fan_mode : unit.unitSetting?.fan_mode_id);
          setFieldValue('fanOperation', unit.unitSetting?.fresh_air?.mode);
          setFieldValue('ppm_on', unit.unitSetting?.fresh_air?.ppm_on);
          setFieldValue('ppm_off', unit.unitSetting?.fresh_air?.ppm_off);

          if (formattedRecirculationMinutesOn || formattedRefreshPeriod) {
            setFieldValue('recircRunLoop', `${formattedRecirculationMinutesOn || ''}/${formattedRefreshPeriod || ''}`);
          } else {
            setFieldValue('recircRunLoop', '');
          }

          setFieldValue('occupiedHours', {
            monday: {
              start_time: formatTime(unit.occHours.monday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.monday?.end_time ?? ''),
              schedule: unit.occHours.monday?.schedule
            },
            tuesday: {
              start_time: formatTime(unit.occHours.tuesday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.tuesday?.end_time ?? ''),
              schedule: unit.occHours.tuesday?.schedule
            },
            wednesday: {
              start_time: formatTime(unit.occHours.wednesday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.wednesday?.end_time ?? ''),
              schedule: unit.occHours.wednesday?.schedule
            },
            thursday: {
              start_time: formatTime(unit.occHours.thursday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.thursday?.end_time ?? ''),
              schedule: unit.occHours.thursday?.schedule
            },
            friday: {
              start_time: formatTime(unit.occHours.friday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.friday?.end_time ?? ''),
              schedule: unit.occHours.friday?.schedule
            },
            saturday: {
              start_time: formatTime(unit.occHours.saturday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.saturday?.end_time ?? ''),
              schedule: unit.occHours.saturday?.schedule
            },
            sunday: {
              start_time: formatTime(unit.occHours.sunday?.start_time ?? ''),
              end_time: formatTime(unit.occHours.sunday?.end_time ?? ''),
              schedule: unit.occHours.sunday?.schedule
            }
          });
          validateForm();
        }
      });
    } else if (newValue.length > 1) {
      setFieldValue('occ_low', '');
      setFieldValue('occ_high', '');
      setFieldValue('occ_ideal', '');
      setFieldValue('un_occ_ideal', '');
      setFieldValue('un_occ_high', '');
      setFieldValue('heat_occ_ideal', '');
      setFieldValue('heat_unocc_ideal', '');
      setFieldValue('heat_cool', null);
      setFieldValue('fan_mode', null);
      setFieldValue('ppm_on', '');
      setFieldValue('ppm_off', '');
      setFieldValue('fanOperation', null);
      setFieldValue('recircRunLoop', null);
      setFieldValue('occupiedHours', {
        monday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        tuesday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        wednesday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        thursday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        friday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        saturday: {
          start_time: '',
          end_time: '',
          schedule: []
        },
        sunday: {
          start_time: '',
          end_time: '',
          schedule: []
        }
      });
    }
    setFieldValue('selectedUnits', newValue);
  };

  return (
    <Formik
      enableReinitialize
      initialValues={initialValues}
      validationSchema={siteData?.isDlc2 ? dlc2ValidationSchema : dlc1ValidationSchema}
      onSubmit={handleSave}
      validateOnBlur={true}
      validateOnChange={false}
      validate={handleScrollToError}
      err
    >
      {({ errors, touched, values, handleChange: formikHandleChange, setFieldValue, resetForm, validateForm }) => {
        const isDisabled = values.selectedUnits.length === 0;

        return (
          <Form>
            <Box sx={{ flexGrow: 1, padding: 2, borderRadius: 2 }}>
              <h3>Select Multiple Units</h3>
              <Grid container spacing={2} justifyContent="left" sx={{ marginBottom: 6 }}>
                <Grid item xs={12} sx={{ textAlign: 'center' }}>
                  <Autocomplete
                    multiple
                    fullWidth
                    id="unit-autocomplete"
                    options={rawUnitData?.sort((a: any, b: any) => a.unit - b.unit) || []}
                    disableCloseOnSelect
                    getOptionLabel={(option) => option.description}
                    isOptionEqualToValue={(option, value) => option?.id === value?.id}
                    onChange={(event, newValue) => handleUnitChange(newValue, setFieldValue, resetForm, validateForm)}
                    renderOption={(props, option) => {
                      const selected = values?.selectedUnits.some((selectedUnit) => selectedUnit?.id === option?.id);
                      return (
                        <li
                          {...props}
                          key={option.id}
                          onClick={() => {
                            const newSelectedUnits = selected
                              ? values?.selectedUnits.filter((unit) => unit.id !== option.id)
                              : [...values.selectedUnits, option];
                            handleUnitChange(newSelectedUnits, setFieldValue, resetForm, validateForm);
                          }}
                        >
                          <Checkbox style={{ marginRight: 25 }} checked={selected} />
                          {`${option?.description} / ${option?.unit}`}
                        </li>
                      );
                    }}
                    value={values?.selectedUnits}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          {...getTagProps({ index })}
                          key={option.id}
                          label={`${option.description} / ${option.unit}`}
                          sx={{ maxWidth: 250 }}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Select units"
                        sx={{
                          maxHeight: 250,
                          '& .MuiInputBase-root': {
                            display: 'flex',
                            flexWrap: 'wrap',
                            overflowY: 'auto'
                          }
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
              {isDisabled && (
                <Typography variant="h6" color="error" align="center" sx={{ marginBottom: 4 }}>
                  Please select a unit/units to configure settings.
                </Typography>
              )}
              <Grid container spacing={2} justifyContent="left" sx={{ opacity: isDisabled ? 0.5 : 1 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Paper sx={{ backgroundColor: 'info.main', padding: 2, textAlign: 'center' }}>
                      <TextField
                        variant="standard"
                        type="text"
                        disabled={isDisabled}
                        name="occ_low"
                        value={values.occ_low}
                        onChange={(e) => handleFieldChange('occ_low', e.target.value.replace(/\D/g, ''), setFieldValue)}
                        InputProps={{
                          disableUnderline: true,
                          sx: styles.commonInputStyle
                        }}
                        sx={{ input: { textAlign: 'center' } }}
                        fullWidth
                      />
                    </Paper>
                    <Typography sx={styles.typographyError}>{errors.occ_low}</Typography>
                    <Typography variant="body2" sx={styles.typography}>
                      OCCUPIED LOW
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Paper sx={{ backgroundColor: 'info.main', padding: 2, textAlign: 'center' }}>
                      <TextField
                        variant="standard"
                        size="small"
                        type="text"
                        disabled={isDisabled}
                        name="un_occ_ideal"
                        value={values.un_occ_ideal}
                        onChange={(e) => handleFieldChange('un_occ_ideal', e.target.value.replace(/\D/g, ''), setFieldValue)}
                        InputProps={{
                          disableUnderline: true,
                          sx: { textAlign: 'center', color: 'white', fontWeight: 'bold', fontSize: '1rem' }
                        }}
                        sx={{ input: { textAlign: 'center' } }}
                        fullWidth
                      />
                    </Paper>
                    <Typography sx={styles.typographyError}>{errors.un_occ_ideal}</Typography>
                    <Typography variant="body2" sx={styles.typography}>
                      UNOCC IDEAL
                    </Typography>
                  </Grid>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Paper sx={{ backgroundColor: 'success.dark', padding: { xs: 3, md: 7 }, textAlign: 'center' }}>
                      <TextField
                        variant="standard"
                        size="small"
                        type="text"
                        disabled={isDisabled}
                        name="occ_ideal"
                        value={values.occ_ideal}
                        onChange={(e) => handleFieldChange('occ_ideal', e.target.value.replace(/\D/g, ''), setFieldValue)}
                        InputProps={{
                          disableUnderline: true,
                          sx: styles.commonInputStyle
                        }}
                        sx={{ input: { textAlign: 'center', fontWeight: 'bold', fontSize: '1rem' } }}
                        fullWidth
                      />
                    </Paper>
                    <Typography sx={styles.typographyError}>{errors.occ_ideal}</Typography>
                    <Typography variant="body2" sx={styles.typography}>
                      SET POINT
                    </Typography>
                  </Grid>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Paper sx={{ backgroundColor: 'info.main', padding: 2, textAlign: 'center' }}>
                      <TextField
                        variant="standard"
                        size="small"
                        type="text"
                        disabled={isDisabled}
                        name="occ_high"
                        value={values.occ_high}
                        onChange={(e) => handleFieldChange('occ_high', e.target.value.replace(/\D/g, ''), setFieldValue)}
                        InputProps={{
                          disableUnderline: true,
                          sx: styles.commonInputStyle
                        }}
                        sx={{ input: { textAlign: 'center', fontWeight: 'bold', fontSize: '1rem' } }}
                        fullWidth
                      />
                    </Paper>
                    <Typography sx={styles.typographyError}>{errors.occ_high}</Typography>
                    <Typography variant="body2" sx={styles.typography}>
                      OCCUPIED HIGH
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sx={{ textAlign: 'center' }}>
                    <Paper sx={{ backgroundColor: 'info.main', padding: 2, textAlign: 'center' }}>
                      <TextField
                        variant="standard"
                        size="small"
                        name="un_occ_high"
                        disabled={isDisabled}
                        type="text"
                        value={values.un_occ_high}
                        onChange={(e) => handleFieldChange('un_occ_high', e.target.value.replace(/\D/g, ''), setFieldValue)}
                        InputProps={{
                          disableUnderline: true,
                          sx: styles.commonInputStyle
                        }}
                        sx={{ input: { textAlign: 'center' } }}
                        fullWidth
                      />
                    </Paper>
                    <Typography sx={styles.typographyError}>{errors.un_occ_high}</Typography>
                    <Typography variant="body2" sx={styles.typography}>
                      UNOCC HIGH
                    </Typography>
                  </Grid>
                </Grid>
              </Grid>
              <Grid container spacing={2} sx={{ opacity: isDisabled ? 0.5 : 1 }}>
                <Grid item xs={12} sm={12} md={10} lg={9.1}>
                  <Grid container spacing={2} justifyContent="center" direction="row">
                    <Grid item xs={6} sm={6} md={3} sx={{ textAlign: 'center' }}>
                      <Paper sx={{ backgroundColor: 'info.main', padding: 2 }}>
                        <TextField
                          variant="standard"
                          size="small"
                          disabled={isDisabled}
                          type="text"
                          name="heat_occ_ideal"
                          value={values.heat_occ_ideal}
                          onChange={(e: any) => handleFieldChange('heat_occ_ideal', e.target.value.replace(/\D/g, ''), setFieldValue)}
                          InputProps={{
                            disableUnderline: true,
                            sx: styles.commonInputStyle
                          }}
                          sx={{ input: { textAlign: 'center' } }}
                          fullWidth
                        />
                      </Paper>
                      <Typography sx={styles.typographyError}>{errors.heat_occ_ideal}</Typography>
                      <Typography variant="body2" sx={styles.typography}>
                        HEAT OCC IDEAL
                      </Typography>
                    </Grid>
                    <Grid item xs={6} sm={6} md={3} sx={{ textAlign: 'center' }}>
                      <Paper sx={{ backgroundColor: 'info.main', padding: 2 }}>
                        <TextField
                          variant="standard"
                          disabled={isDisabled}
                          size="small"
                          type="text"
                          name="heat_unocc_ideal"
                          value={values.heat_unocc_ideal}
                          onChange={(e: any) => handleFieldChange('heat_unocc_ideal', e.target.value.replace(/\D/g, ''), setFieldValue)}
                          InputProps={{
                            disableUnderline: true,
                            sx: styles.commonInputStyle
                          }}
                          sx={{ input: { textAlign: 'center' } }}
                          fullWidth
                        />
                      </Paper>
                      <Typography sx={styles.typographyError}>{errors.heat_unocc_ideal}</Typography>
                      <Typography variant="body2" sx={styles.typography}>
                        HEAT UNOCC IDEAL
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Box>
            <div>
              <div>
                <h3>HVAC CONTROL MODE</h3>
                <Grid container spacing={2}>
                  <Grid
                    item
                    container
                    spacing={2}
                    justifyContent={'space-between'}
                    xs={12}
                    sm={9}
                    md={siteData?.dlcType == DLC_TYPE.DLC2 ? 5 : 6}
                    sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: 2 }}
                  >
                    <Button
                      disabled={isDisabled}
                      onClick={() => {
                        handleFieldChange('heat_cool', siteData?.dlcType == DLC_TYPE.DLC2 ? 'cool' : 'COOL', setFieldValue);
                      }}
                      sx={{
                        width: { md: '100px', xs: '100px' },
                        backgroundColor: values.heat_cool?.toLowerCase() === 'cool' ? 'rgb(23,119,190)' : styles.returnBgColor(),
                        color: values.heat_cool?.toLowerCase() === 'cool' ? 'white' : styles.returnTxtColor(),
                        '&:hover': {
                          backgroundColor: 'rgba(23,119,190, 0.7)'
                        }
                      }}
                      title="Set the mode to Cool"
                    >
                      COOL
                    </Button>
                    <Button
                      disabled={isDisabled}
                      onClick={() => {
                        handleFieldChange('heat_cool', siteData?.dlcType == DLC_TYPE.DLC2 ? 'auto' : 'AUTO', setFieldValue);
                      }}
                      sx={{
                        width: { md: '100px', xs: '100px' },
                        backgroundColor: values.heat_cool?.toLowerCase() === 'auto' ? 'success.main' : styles.returnBgColor(),
                        color: values.heat_cool?.toLowerCase() === 'auto' ? 'white' : styles.returnTxtColor(),
                        '&:hover': {
                          backgroundColor: values.heat_cool?.toLowerCase() === 'auto' ? 'rgba(76,175,80, 0.8)' : 'rgba(0,0,0,0.2)'
                        },
                        '&:active': {
                          backgroundColor: values.heat_cool?.toLowerCase() === 'auto' ? 'success.dark' : styles.returnBgColor()
                        }
                      }}
                      title="Set the mode to Auto"
                    >
                      AUTO
                    </Button>

                    <Button
                      disabled={isDisabled}
                      onClick={() => {
                        handleFieldChange('heat_cool', siteData?.dlcType == DLC_TYPE.DLC2 ? 'heat' : 'HEAT', setFieldValue);
                      }}
                      sx={{
                        width: { md: '100px', xs: '100px' },
                        backgroundColor: values.heat_cool?.toLowerCase() === 'heat' ? 'error.main' : styles.returnBgColor(),
                        color: values.heat_cool?.toLowerCase() === 'heat' ? 'white' : styles.returnTxtColor(),
                        '&:hover': {
                          backgroundColor: values.heat_cool?.toLowerCase() === 'heat' ? 'rgba(244,67,54, 0.8)' : 'rgba(0,0,0,0.2)'
                        },
                        '&:active': {
                          backgroundColor: values.heat_cool?.toLowerCase() === 'heat' ? 'error.dark' : styles.returnBgColor()
                        }
                      }}
                      title="Set the mode to Heat"
                    >
                      HEAT
                    </Button>
                    {/* dlc1 */}
                    {siteData?.dlcType == DLC_TYPE.DLC1 && (
                      <Button
                        disabled={isDisabled}
                        onClick={() => handleFieldChange('heat_cool', 'BYPASS', setFieldValue)}
                        sx={{
                          maxHeight: '40px',
                          width: { md: '100px', xs: '100px' },
                          backgroundColor: values.heat_cool?.toLowerCase() === 'bypass' ? 'info.main' : styles.returnBgColor(),
                          color: values.heat_cool?.toLowerCase() === 'bypass' ? 'white' : styles.returnTxtColor(),
                          '&:hover': {
                            backgroundColor: values.heat_cool?.toLowerCase() === 'bypass' ? 'info.dark' : 'rgba(0,0,0,0.2)'
                          }
                        }}
                      >
                        BYPASS
                      </Button>
                    )}
                  </Grid>
                </Grid>
              </div>

              <div>
                <h3>FAN MODE</h3>
                <Grid
                  item
                  container
                  spacing={2}
                  justifyContent={'space-between'}
                  xs={12}
                  sm={9}
                  md={siteData?.dlcType == DLC_TYPE.DLC2 ? 5 : 6}
                  sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: 2 }}
                >
                  <Button
                    disabled={isDisabled}
                    onClick={() => handleFieldChange('fan_mode', siteData?.dlcType == DLC_TYPE.DLC2 ? 'on' : '6', setFieldValue)}
                    sx={{
                      borderRadius: '8px',
                      width: { md: '100px', xs: '100px' },
                      backgroundColor:
                        String(values.fan_mode)?.toLowerCase() === (siteData?.dlcType == DLC_TYPE.DLC2 ? 'on' : '6')
                          ? 'success.main'
                          : styles.returnBgColor(),
                      color:
                        String(values.fan_mode)?.toLowerCase() === (siteData?.dlcType == DLC_TYPE.DLC2 ? 'on' : '6')
                          ? 'white'
                          : styles.returnTxtColor()
                    }}
                  >
                    ON
                  </Button>
                  <Button
                    disabled={isDisabled}
                    onClick={() => handleFieldChange('fan_mode', siteData?.dlcType == DLC_TYPE.DLC2 ? 'auto' : '1', setFieldValue)}
                    sx={{
                      borderRadius: '8px',
                      width: { md: '100px', xs: '100px' },
                      backgroundColor:
                        String(values.fan_mode)?.toLowerCase() === (siteData?.dlcType == DLC_TYPE.DLC2 ? 'auto' : '1')
                          ? 'success.main'
                          : styles.returnBgColor(),
                      color:
                        String(values.fan_mode)?.toLowerCase() === (siteData?.dlcType == DLC_TYPE.DLC2 ? 'auto' : '1')
                          ? 'white'
                          : styles.returnTxtColor()
                    }}
                  >
                    AUTO
                  </Button>
                  <Button
                    sx={{
                      width: { md: '100px', xs: '100px' },
                      visibility: 'hidden'
                    }}
                  ></Button>
                  {siteData?.dlcType == DLC_TYPE.DLC1 && (
                    <Button
                      sx={{
                        width: { md: '100px', xs: '100px' },
                        visibility: 'hidden'
                      }}
                    ></Button>
                  )}
                </Grid>
              </div>

              <div>
                <h3>FAN OPERATION</h3>
                <Box sx={{ display: 'flex', alignItems: 'left', flexDirection: { xs: 'column', md: 'row' } }}>
                  <Grid
                    item
                    container
                    spacing={2}
                    justifyContent={'space-between'}
                    xs={12}
                    sm={9}
                    md={siteData?.dlcType == DLC_TYPE.DLC2 ? 5 : 6}
                    sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: 1 }}
                  >
                    {siteData?.dlcType == DLC_TYPE.DLC2 ? (
                      <Button
                        disabled={isDisabled}
                        onClick={() =>
                          handleFieldChange('fanOperation', siteData?.dlcType == DLC_TYPE.DLC2 ? 'auto' : 'AUTO', setFieldValue)
                        }
                        sx={{
                          maxHeight: '40px',
                          width: { md: '100px', xs: '100px' },
                          backgroundColor: values.fanOperation?.toLowerCase() === 'auto' ? 'info.main' : styles.returnBgColor(),
                          color: values.fanOperation?.toLowerCase() === 'auto' ? 'white' : styles.returnTxtColor(),
                          '&:hover': {
                            backgroundColor: values.fanOperation?.toLowerCase() === 'auto' ? 'info.dark' : 'rgba(0,0,0,0.2)'
                          }
                        }}
                      >
                        AUTO
                      </Button>
                    ) : (
                      //dlc1
                      <Button
                        disabled={isDisabled}
                        onClick={() => handleFieldChange('fanOperation', 'NONE', setFieldValue)}
                        sx={{
                          maxHeight: '40px',
                          width: { md: '100px', xs: '100px' },
                          backgroundColor: values.fanOperation?.toLowerCase() === 'none' ? 'info.main' : styles.returnBgColor(),
                          color: values.fanOperation?.toLowerCase() === 'none' ? 'white' : styles.returnTxtColor(),
                          '&:hover': {
                            backgroundColor: values.fanOperation?.toLowerCase() === 'none' ? 'info.dark' : 'rgba(0,0,0,0.2)'
                          }
                        }}
                      >
                        NONE
                      </Button>
                    )}

                    <Button
                      disabled={isDisabled}
                      onClick={() =>
                        handleFieldChange('fanOperation', siteData?.dlcType == DLC_TYPE.DLC2 ? 'occupied_hours' : 'OCC', setFieldValue)
                      }
                      sx={{
                        maxHeight: '40px',
                        width: { md: '100px', xs: '100px' },
                        backgroundColor:
                          values.fanOperation?.toLowerCase() === 'occupied_hours' || values.fanOperation?.toLowerCase() === 'occ'
                            ? 'info.main'
                            : styles.returnBgColor(),
                        color:
                          values.fanOperation?.toLowerCase() === 'occupied_hours' || values.fanOperation?.toLowerCase() === 'occ'
                            ? 'white'
                            : styles.returnTxtColor(),
                        '&:hover': {
                          backgroundColor:
                            values.fanOperation?.toLowerCase() === 'occupied_hours' || values.fanOperation?.toLowerCase() === 'occ'
                              ? 'info.dark'
                              : 'rgba(0,0,0,0.2)'
                        }
                      }}
                    >
                      OCC HRS
                    </Button>
                    <Button
                      disabled={isDisabled}
                      onClick={() =>
                        handleFieldChange('fanOperation', siteData?.dlcType == DLC_TYPE.DLC2 ? 'recirculation' : 'RECIRC', setFieldValue)
                      }
                      sx={{
                        maxHeight: '40px',
                        width: { md: '100px', xs: '100px' },
                        backgroundColor:
                          values.fanOperation?.toLowerCase() === 'recirculation' || values.fanOperation?.toLowerCase() === 'recirc'
                            ? 'info.main'
                            : styles.returnBgColor(),
                        color:
                          values.fanOperation?.toLowerCase() === 'recirculation' || values.fanOperation?.toLowerCase() === 'recirc'
                            ? 'white'
                            : styles.returnTxtColor(),
                        '&:hover': {
                          backgroundColor:
                            values.fanOperation?.toLowerCase() === 'recirculation' || values.fanOperation?.toLowerCase() === 'recirc'
                              ? 'info.dark'
                              : 'rgba(0,0,0,0.2)'
                        }
                      }}
                    >
                      RECIRC
                    </Button>
                    {/* dlc1 */}
                    {siteData?.dlcType == DLC_TYPE.DLC1 && (
                      <Button
                        disabled={isDisabled}
                        onClick={() => handleFieldChange('fanOperation', 'CO2', setFieldValue)}
                        sx={{
                          maxHeight: '40px',
                          width: { md: '100px', xs: '100px' },
                          backgroundColor: values.fanOperation?.toLowerCase() === 'co2' ? 'info.main' : styles.returnBgColor(),
                          color: values.fanOperation?.toLowerCase() === 'co2' ? 'white' : styles.returnTxtColor(),
                          '&:hover': {
                            backgroundColor: values.fanOperation?.toLowerCase() === 'co2' ? 'info.dark' : 'rgba(0,0,0,0.2)'
                          }
                        }}
                      >
                        CO2
                      </Button>
                    )}
                  </Grid>
                  {values.fanOperation?.toLowerCase() === 'recirculation' ||
                    (values.fanOperation?.toLowerCase() === 'recirc' && (
                      <>
                        <TextField
                          disabled={isDisabled}
                          id="outlined-basic"
                          variant="outlined"
                          placeholder="Minutes On/Refresh Period (min)"
                          label="RECIRC RUN LOOP"
                          name="recircRunLoop"
                          value={values.recircRunLoop}
                          onChange={(e) => {
                            let input = e.target.value.replace(/\D/g, '');

                            if (input.length > 2) {
                              input = input.slice(0, 2) + '/' + input.slice(2, 4);
                            } else if (input.length === 2) {
                              input = input + '/';
                            }

                            setFieldValue('recircRunLoop', input);
                            const [minutesOn, refreshPeriod] = input.split('/');
                            updateUnitsToPatchObj('recircRunLoop', { minutesOn, refreshPeriod }, null);
                          }}
                          sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: { xs: 2, md: 1 }, width: { xs: '100%', sm: 'auto' } }}
                          error={Boolean(touched.recircRunLoop && errors.recircRunLoop)}
                          helperText={touched.recircRunLoop && errors.recircRunLoop}
                        />
                      </>
                    ))}
                  {values.fanOperation?.toLowerCase() === 'co2' && (
                    <>
                      <Box>
                        <TextField
                          id="outlined-basic"
                          variant="outlined"
                          placeholder="PPM ON"
                          label="PPM ON"
                          value={values.ppm_on}
                          onChange={(e: any) => handleFieldChange('ppm_on', e.target.value.replace(/\D/g, ''), setFieldValue)}
                          name="ppm_on"
                          sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: { xs: 2, md: 1 }, width: { xs: '100%', sm: 'auto' } }}
                        />
                        <TextField
                          id="outlined-basic"
                          variant="outlined"
                          placeholder="PPM OFF"
                          value={values.ppm_off}
                          onChange={(e: any) => handleFieldChange('ppm_off', e.target.value.replace(/\D/g, ''), setFieldValue)}
                          label="PPM OFF"
                          name="ppm_off"
                          sx={{ marginLeft: { xs: 0, md: 5 }, marginTop: { xs: 2, md: 1 }, width: { xs: '100%', sm: 'auto' } }}
                        />
                      </Box>
                    </>
                  )}
                </Box>
              </div>
            </div>

            <div style={{ display: isDisabled ? 'none' : 'block' }}>
              <h3>Occupied Hours:</h3>
              <ScheduleTable
                data={values.occupiedHours}
                onChange={formikHandleChange}
                setFieldValue={setFieldValue}
                siteData={siteData}
                setPatchObj={setPatchObj}
                values={values}
                updateUnitsToPatchObj={updateUnitsToPatchObj}
                errors={errors.occupiedHours}
                touched={touched.occupiedHours}
              />
            </div>

            <Box sx={{ textAlign: 'center', marginTop: 3 }}>
              <Button variant="contained" color="primary" type="submit" disabled={isDisabled}>
                {values.selectedUnits.length > 1 ? 'Apply to All Selected Units' : 'Save Settings'}
              </Button>
            </Box>

            {/* Confirmation Modal */}
            <Modal
              hideBackdrop={true}
              open={confirmationOpen}
              onClose={handleCancelApply}
              aria-labelledby="confirmation-dialog-title"
              aria-describedby="confirmation-dialog-description"
            >
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  bgcolor: 'background.paper',
                  boxShadow: 24,
                  p: 4,
                  borderRadius: 2
                }}
              >
                <Typography id="confirmation-dialog-title" variant="h6" component="h2">
                  Confirm Apply to All Units
                </Typography>
                <Typography id="confirmation-dialog-description" sx={{ mt: 2 }}>
                  Are you sure you want to apply these settings to all selected units?
                </Typography>
                <Grid container spacing={2} justifyContent="flex-end" sx={{ mt: 3 }}>
                  <Grid item>
                    <Button variant="outlined" onClick={handleCancelApply}>
                      Cancel
                    </Button>
                  </Grid>
                  <Grid item>
                    <Button variant="contained" color="primary" onClick={handleConfirmApply}>
                      Apply to All
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            </Modal>
          </Form>
        );
      }}
    </Formik>
  );
};

export default TemperatureControl;
