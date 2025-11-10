import { Dlc3Schedule } from 'types/site';
import { parseTime } from 'utils/converter';
import * as yup from 'yup';

export const overrideValidationSchema = yup.object({
  overRideStatus: yup.string().required('Override status is required'),
  overRideTemperatureValue: yup
    .number()
    .typeError('Override temperature value should be a number')
    .required('Override temperature value is required')
    .min(0, 'Override temperature value must be between 0 to 100')
    .max(80, 'Override temperature value must be between 0 to 80'),
  overRideStart: yup.string().required('Override start is required'),
  overRideEnd: yup
    .string()
    .required('Override end is required')
    .test('is-after-start', 'Override end must be after Override start', function (value) {
      const { overRideStart } = this.parent;

      return parseTime(value) > parseTime(overRideStart);
    })
});

export const supplySensorSettingsValidationSchema = yup.object({
  supplySensorEnabled: yup.string().required('Enabled is required'),
  cutOffCool: yup
    .number()
    .typeError('Cut off cool should be a number')
    .required('Cut off cool is required')
    .min(0, 'Cut off cool value must be between 0 and 50')
    .max(50, 'Cut off cool value must be between 0 and 50'),
  cutOffHeat: yup
    .number()
    .typeError('Cut off heat should be a number')
    .required('Cut off heat is required')
    .min(0, 'Cut off heat value must be between 0 and 150')
    .max(150, 'Cut off heat value must be between 0 and 150'),
  cutInCool: yup
    .number()
    .typeError('Cut in cool should be a number')
    .required('Cut in cool is required')
    .min(0, 'Cut in cool value must be between 0 and 70')
    .max(70, 'Cut in cool value must be between 0 and 70'),
  cutInHeat: yup
    .number()
    .typeError('Cut in heat should be a number')
    .required('Cut in heat is required')
    .min(0, 'Cut in heat value must be between 0 and 120')
    .max(120, 'Cut in heat value must be between 0 and 120')
});

export const temperatureSettingsValidationSchema = yup.object({
  occupiedLow: yup
    .number()
    .typeError('Occupied Low should be a number')
    .required('Occupied Low is required')
    .min(0, 'Occupied Low must be between 0 and 80')
    .max(80, 'Occupied Low must be between 0 and 80'),
  occupiedHigh: yup
    .number()
    .typeError('Occupied High should be a number')
    .required('Occupied High is required')
    .min(0, 'Occupied High must be between 0 and 80')
    .max(80, 'Occupied High must be between 0 and 80'),
  occupiedIdeal: yup
    .number()
    .typeError('Occupied Ideal should be a number')
    .required('Occupied Ideal is required')
    .min(0, 'Occupied Ideal must be between 0 and 80')
    .max(80, 'Occupied Ideal must be between 0 and 80'),
  unOccupiedIdeal: yup
    .number()
    .typeError('Unoccupied Ideal should be a number')
    .required('Unoccupied Ideal is required')
    .min(0, 'Unoccupied Ideal must be between 0 and 80')
    .max(80, 'Unoccupied Ideal must be between 0 and 80'),
  unOccupiedHigh: yup
    .number()
    .typeError('Unoccupied High should be a number')
    .required('Unoccupied High is required')
    .min(0, 'Unoccupied High must be between 0 and 80')
    .max(80, 'Unoccupied High must be between 0 and 80'),
  optimalPrecoolStart: yup.string().required('Optimal precool start is required'),
  precoolPeakStart: yup.string().required('Precool peak start is required'),

  precoolTime: yup
    .number()
    .typeError('Precool Time should be a number')
    .required('Precool Time is required')
    .min(0, 'Precool Time must be between 0 and 100')
    .max(100, 'Precool Time must be between 0 and 100'),
  precoolPeakTime: yup
    .number()
    .typeError('Precool Peak Time should be a number')
    .required('Precool Peak Time is required')
    .min(0, 'Precool Peak Time must be between 0 and 100')
    .max(100, 'Precool Peak Time must be between 0 and 100'),
  occupiedIdealWarm: yup
    .number()
    .typeError('Occupied Ideal (Warm)should be a number')
    .required('Occupied Ideal (Warm) is required')
    .min(0, 'Occupied Ideal (Warm) must be between 0 and 80')
    .max(80, 'Occupied Ideal (Warm) must be between 0 and 80'),
  unOccupiedIdealWarm: yup
    .number()
    .typeError('Unoccupied Ideal (Warm) should be a number')
    .required('Unoccupied Ideal (Warm) is required')
    .min(0, 'Unoccupied Ideal (Warm) must be between 0 and 80')
    .max(80, 'Unoccupied Ideal (Warm) must be between 0 and 80'),
  optimalPreheatStartWarm: yup.string().required('Optimal preheat start is required'),

  preheatTimeWarm: yup
    .number()
    .typeError('Preheat Time (Warm) should be a number')
    .required('Preheat Time (Warm) is required')
    .min(0, 'Preheat Time (Warm) must be between 0 and 200')
    .max(200, 'Preheat Time (Warm) must be between 0 and 200')
});

export const temperatureVariableValidationSchema = yup.object({
  switchDelta: yup
    .number()
    .typeError('Switch Delta should be a number')
    .required('Switch Delta is required')
    .min(0, 'Switch Delta must be between 0 and 10')
    .max(10, 'Switch Delta must be between 0 and 10'),

  minimumSwitchTime: yup
    .number()
    .typeError('Minimum Switch Time should be a number')
    .required('Minimum Switch Time is required')
    .min(0, 'Minimum Switch Time must be between 0 and 200')
    .max(200, 'Minimum Switch Time must be between 0 and 200'),

  hysterisis: yup
    .number()
    .typeError('Hysterisis should be a number')
    .required('Hysterisis is required')
    .min(0, 'Hysterisis must be between 0 and 5')
    .max(5, 'Hysterisis must be between 0 and 5'),

  shortCyclingProtectionTime: yup
    .number()
    .typeError('Short Cycling Protection Time should be a number')
    .required('Short Cycling Protection Time is required')
    .min(0, 'Short Cycling Protection Time must be between 0 and 200')
    .max(200, 'Short Cycling Protection Time must be between 0 and 200'),

  fanDelay: yup
    .number()
    .typeError('Fan Delay should be a number')
    .required('Fan Delay is required')
    .min(0, 'Fan Delay must be between 0 and 200')
    .max(200, 'Fan Delay must be between 0 and 200'),

  highHeatLimit: yup
    .number()
    .typeError('High Heat Limit should be a number')
    .required('High Heat Limit is required')
    .min(0, 'High Heat Limit must be between 0 and 200')
    .max(200, 'High Heat Limit must be between 0 and 200'),

  coolLowLimit: yup
    .number()
    .typeError('Cool Low Limit should be a number')
    .required('Cool Low Limit is required')
    .min(0, 'Cool Low Limit must be between 0 and 200')
    .max(200, 'Cool Low Limit must be between 0 and 200')
});

export const powerSettingsValidationSchema = yup.object({
  coolingMultiStageCapable: yup.string().required('Cooling multi stage capable is required'),
  decompressionTime: yup
    .number()
    .integer('Decompression time cannot have decimals')
    .typeError('Decompression time cannot contain letters or symbols')
    .required('Decompression time is required')
    .min(0, 'Minimum decompression time must be atleast 0'),
  computePower: yup.string().required('Compute power is required'),
  volts: yup.number().typeError('Volts  cannot contain letters or symbols').required('Volts is required').min(0, 'Volts must be atleast 0'),
  phase: yup.string().required('Phase is required'),
  comp1Amp: yup
    .number()
    .typeError('Compressor 1 Amp cannot contain letters or symbols')
    .required('Compressor 1 Amp is required')
    .min(0, 'Compressor 1 Amp must be atleast 0'),
  comp2Amp: yup
    .number()
    .typeError('Compressor 2 Amp cannot contain letters or symbols')
    .required('Compressor 2 Amp is required')
    .min(0, 'Compressor 1 Amp must be atleast 0'),
  comp3Amp: yup
    .number()
    .typeError('Compressor 3 Amp cannot contain letters or symbols')
    .required('Compressor 3 Amp is required')
    .min(0, 'Compressor 3 Amp must be atleast 0'),
  comp1Kw: yup
    .number()
    .typeError('Compressor 1 Kw cannot contain letters or symbols')
    .required('Compressor 1 Kw is required')
    .min(0, 'Compressor 1 Kw must be atleast 0'),
  comp2Kw: yup
    .number()
    .typeError('Compressor 2 Kw cannot contain letters or symbols')
    .required('Compressor 2 Kw is required')
    .min(0, 'Compressor 2 Kw must be atleast 0'),
  comp3Kw: yup
    .number()
    .typeError('Compressor 3 Kw cannot contain letters or symbols')
    .required('Compressor 3 Kw is required')
    .min(0, 'Compressor 3 Kw must be atleast 0'),
  heatingMultiStageCapable: yup.string().required('Heating multi stage capable is required'),
  type: yup.string().required('Heat type is required'),
  stage1Kw: yup
    .number()
    .typeError('Stage 1 Kw cannot contain letters or symbols')
    .required('Stage 1 Kw is required')
    .min(0, 'Stage 1 Kw must be atleast 0'),
  stage2Kw: yup
    .number()
    .typeError('Stage 2 Kw cannot contain letters or symbols')
    .required('Stage 2 Kw is required')
    .min(0, 'Stage 2 Kw must be atleast 0'),
  stage1Btu: yup
    .number()
    .typeError('Stage 1 Btu cannot contain letters or symbols')
    .required('Stage 1 Btu is required')
    .min(0, 'Stage 1 Btu must be atleast 0'),
  stage2Btu: yup
    .number()
    .typeError('Stage 2 Btu cannot contain letters or symbols')
    .required('Stage 2 Btu is required')
    .min(0, 'Stage 2 Btu must be atleast 0')
});

// Define a schedule item schema
const scheduleSchema = yup.object().shape({
  day: yup.string().required('Day is required'),
  temp: yup
    .number()
    .typeError('Temperature should be a number')
    .required('Temperature is required')
    .min(55, 'Temperature must be at least 55°F')
    .max(80, 'Temperature must be at most 80°F'),
  row_id: yup.number().integer().required('Row ID is required'),
  start_time: yup.string().required('Start time is required'),
  end_time: yup
    .string()
    .required('End time is required')
    .test('is-after-start', 'End time must be after start time', function (value) {
      return parseTime(value) > parseTime(this.parent.start_time);
    }),
  description: yup.string().required('Description is required')
});

// Define day schema for conditional validation
const createDaySchema = (day: string) =>
  yup.object().shape({
    start_time: yup
      .string()
      .nullable()
      .when('$schedules', (schedules: Dlc3Schedule[] | undefined, schema) => {
        // Only validate if NO schedules exist for this day
        const hasSchedule = schedules?.some((schedule) => schedule?.day === day);

        return hasSchedule ? schema : schema.required('Start time is required');
      }),

    end_time: yup
      .string()
      .nullable()
      .when('$schedules', (schedules: Dlc3Schedule[] | undefined, schema) => {
        const hasSchedule = schedules?.some((schedule) => schedule?.day === day);
        return hasSchedule ? schema : schema.required('End time is required');
      })
      .when('start_time', (startTime, schema) => {
        // Ensure end_time is required if start_time is set
        return startTime ? schema.required('End time is required if start time is set') : schema;
      })
  });

// Define the occupancy settings schema for all days
const occupancySettingsSchema = yup.object().shape({
  monday: createDaySchema('monday'),
  tuesday: createDaySchema('tuesday'),
  wednesday: createDaySchema('wednesday'),
  thursday: createDaySchema('thursday'),
  friday: createDaySchema('friday'),
  saturday: createDaySchema('saturday'),
  sunday: createDaySchema('sunday')
});

// Combine into one validation schema
export const occupancyHrsValidationSchema = yup.object().shape({
  schedules: yup.array().of(scheduleSchema).optional(),
  occupancySetting: occupancySettingsSchema.required('Occupancy settings are required')
});

export const unitConfigValidationSchema = yup.object({
  dlcUnitType: yup.string().required('DLC Unit Type is required'),
  unitSetupType: yup.string().required('Unit Setup Type is required'),
  mode: yup.string().required('Mode Type is required'),
  auxStatus: yup.boolean(),
  aux_delta: yup
    .number()
    .required('Aux Delta is required')
    .test('is-number', 'Aux Delta must be a valid number', (value) => {
      if (!value) {
        return true;
      }
      const num = Number(value);
      return !isNaN(num) && isFinite(num);
    })
    .test('is-positive', 'Aux Delta must be greater than or equal to 0', (value) => {
      if (!value) {
        return true;
      }
      const num = Number(value);
      return !isNaN(num) && num >= 0;
    })
});

export const fanSettingsValidationSchema = yup.object({
  fanMode: yup.string().required('Fan Mode is required'),
  fanOperationMode: yup.string().required('Fan Operation Mode is required'),
  recirculationMinutesOn: yup
    .number()
    .integer('Recirculation Minutes On cannot have decimals')
    .typeError('Recirculation Minutes On should be a number')
    .when('fanOperationMode', {
      is: 'recirculation',
      then: (schema) => schema.required('Recirculation Minutes On is required'),
      otherwise: (schema) => schema.notRequired()
    }),
  refreshPeriod: yup
    .number()
    .integer('Refresh Period cannot have decimals')
    .typeError('Refresh Period should be a number')
    .when('fanOperationMode', {
      is: 'recirculation',
      then: (schema) => schema.required('Refresh Period is required'),
      otherwise: (schema) => schema.notRequired()
    })
});

export const alertSettingValidationSchema = yup.object({
  warmLimit: yup
    .number()
    .typeError('Warm limit should be a number')
    .required('Warm limit is required')
    .min(60, 'Warm limit must be between 60 and 100')
    .max(100, 'Warm limit must be between 60 and 100'),
  coldLimit: yup
    .number()
    .typeError('Cold limit should be a number')
    .required('Cold limit is required')
    .min(35, 'Cool Limit must be between 35 and 65')
    .max(65, 'Cool Limit must be between 35 and 65'),
  tempAlertDelay: yup
    .number()
    .typeError('Temperature Alert Delay should be a number')
    .required('Temperature Alert Delay is required')
    .min(0, 'Temperature Alert Delay must be atleast 0'),
  status: yup.string().required('Status is required')
});

export const debuggerOptionsValidationSchema = yup.object({
  debuggerMode: yup.string().required('Debugger mode is required'),
  debuggerRelayStatus: yup
    .string()
    .oneOf(['STAND_BY', 'FAN_ON', 'COOL1', 'COOL2', 'HEAT1', 'HEAT2', 'HEAT1_AUX', 'HEAT2_AUX'], 'Invalid relay status')
    .required('Relay status is required')
});

export const completeSchema = yup.object().shape({
  ...unitConfigValidationSchema.fields,
  ...overrideValidationSchema.fields,
  ...supplySensorSettingsValidationSchema.fields,
  ...temperatureVariableValidationSchema.fields,
  ...fanSettingsValidationSchema.fields,
  ...temperatureSettingsValidationSchema.fields,
  ...powerSettingsValidationSchema.fields,
  ...debuggerOptionsValidationSchema.fields,
  ...alertSettingValidationSchema.fields,
  ...occupancyHrsValidationSchema.fields
});
