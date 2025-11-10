'use client';

import { useState, ReactNode } from 'react';

// MATERIAL - UI
import Button from '@mui/material/Button';
import Step from '@mui/material/Step';
import Stepper from '@mui/material/Stepper';
import StepLabel from '@mui/material/StepLabel';
import Stack from '@mui/material/Stack';

import { MainCard } from '@components/MainCard';
import AnimateButton from 'components/@extended/AnimateButton';
import OverrideForm from './Override';
import { FormikHelpers, useFormik } from 'formik';
import {
  alertSettingValidationSchema,
  completeSchema,
  debuggerOptionsValidationSchema,
  fanSettingsValidationSchema,
  occupancyHrsValidationSchema,
  overrideValidationSchema,
  powerSettingsValidationSchema,
  supplySensorSettingsValidationSchema,
  temperatureSettingsValidationSchema,
  temperatureVariableValidationSchema,
  unitConfigValidationSchema
} from './Dlc3-Unit-Setting-Validation';
import PowerSettingsForm from './Power-Settings';
import OccupiedHours from './Occupancy-Settings';
import { Dlc3GlobalSettings, Dlc3Schedule } from 'types/site';
import { useUpdateDlc3Settings } from 'hooks/dlc3/dlc';
import SupplySensorSettingForm from './Supply-Sensor-Settings';
import TemperatureSettingForm from './Temperature-Settings';
import TemperatureVariableForm from './Temperature-Variables';
import UnitConfigForm from './Unit-Config';
import FanSettingForm from './Fan-Settings';
import SettingsPreview from './Settings-Preview';
import DebuggerOptionsForm from './Debugger-Options';
import { getDlc3UnitSettingChanges } from 'utils/getDlc3UnitSettingChanges';
import { dlc3UnitSettingFieldsToCompare } from 'types/common';
import TemperatureAlarmForm from './Temperature-Alarm';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

export interface Dlc3UnitSettingsProps {
  dlc3DeviceSettings: Dlc3GlobalSettings;
  id: string;
  hostname: string;
  deviceEUI: string;
  deviceProfileId: string;
  applicationId: string;
  name: string;
  organizationId: string;
  resourceName: string;
  siteId: string;
  unitNumber: number;
  zoneId: string;
}

const Dlc3UnitSettings = ({ data }: { data: Dlc3UnitSettingsProps }) => {
  const { user } = useAuthStore();

  const [activeStep, setActiveStep] = useState(0);
  const [errorIndex, setErrorIndex] = useState<number | null>(null);
  const [allErrors, setAllErrors] = useState<Record<string, string>>({});

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const { isPending: updateSettingsLoading, mutateAsync: updateSettings } = useUpdateDlc3Settings(logActivityChange);
  const [changes, setChanges] = useState([]);

  const stepSchemas = [
    unitConfigValidationSchema,
    overrideValidationSchema,
    supplySensorSettingsValidationSchema,
    temperatureSettingsValidationSchema,
    temperatureVariableValidationSchema,
    fanSettingsValidationSchema,
    powerSettingsValidationSchema,
    debuggerOptionsValidationSchema,
    alertSettingValidationSchema,
    occupancyHrsValidationSchema,
    ''
  ];

  const handleBack = () => {
    setActiveStep(activeStep - 1);
  };

  const handleNext = async (values: any, actions: FormikHelpers<any>) => {
    try {
      // @ts-expect-error: Ignoring until types been added.
      await stepSchemas[activeStep].validate(values, { abortEarly: false });

      if (activeStep < stepSchemas.length - 1) {
        setActiveStep(activeStep + 1);
        actions.setTouched({});
      }
    } catch (err: any) {
      const errors = err.inner.reduce((acc: any, curr: any) => {
        acc[curr.path] = curr.message;
        return acc;
      }, {});
      setAllErrors((prev) => ({ ...prev, ...errors })); // Preserve previous errors
      actions.setErrors(errors);
    }
  };

  const handleSaveSettings = async (values: any, actions: FormikHelpers<any>, shouldUpdate?: boolean) => {
    try {
      await completeSchema.validate(values, { abortEarly: false });
      const newSchedulesMap = new Map(values.schedules.map((schedule: Dlc3Schedule) => [schedule.uuid, schedule]));
      // Update occupancySetting schedules
      Object.keys(values?.occupancySetting).forEach((day) => {
        values.occupancySetting[day].schedule = values.occupancySetting[day].schedule
          .filter((schedule: Dlc3Schedule) => values.sc?.some((s: Dlc3Schedule) => s.uuid === schedule.uuid)) // Remove schedules not in allSchedules
          .map((schedule: Dlc3Schedule) => newSchedulesMap.get(schedule.uuid) || schedule); // Overwrite with new schedule if exists
      });

      values.schedules.forEach((schedule: Dlc3Schedule) => {
        if (values.occupancySetting[schedule.day]) {
          const existingIndex = values.occupancySetting[schedule.day].schedule.findIndex((s: Dlc3Schedule) => s.uuid === schedule.uuid);

          if (existingIndex !== -1) {
            // Override existing entry
            values.occupancySetting[schedule.day].schedule[existingIndex] = schedule;
          } else {
            // Add new entry
            values.occupancySetting[schedule.day].schedule.push(schedule);
          }
        }
      });
      const updateSettingsPayload = {
        id: data?.id,
        hostName: data?.hostname,
        unitId: data?.unitNumber,
        data: {
          eui: data?.deviceEUI,
          mode: values.mode,
          status: data?.dlc3DeviceSettings.status,
          supply: data?.dlc3DeviceSettings.supply,
          site_id: data?.siteId,
          unit_id: data?.unitNumber,
          humidity: data?.dlc3DeviceSettings.humidity,
          set_temp: data?.dlc3DeviceSettings.set_temp,
          is_latest: data?.dlc3DeviceSettings.is_latest,
          unit_type: data?.dlc3DeviceSettings.unit_type,
          updated_at: data?.dlc3DeviceSettings.updated_at,
          dlc_managed: data?.dlc3DeviceSettings.dlc_managed,
          demand_managed: data?.dlc3DeviceSettings.demand_managed,
          wires_relay: {
            e: data?.dlc3DeviceSettings.wires_relay.e,
            g: data?.dlc3DeviceSettings.wires_relay.g,
            ob: data?.dlc3DeviceSettings.wires_relay.ob,
            w1: data?.dlc3DeviceSettings.wires_relay.w1,
            y1: data?.dlc3DeviceSettings.wires_relay.y1,
            y2_gl: data?.dlc3DeviceSettings.wires_relay.y2_gl,
            w2_aux: data?.dlc3DeviceSettings.wires_relay.w2_aux
          },
          cool_setting: {
            occ_low: parseFloat(values.occupiedLow),
            occ_high: parseFloat(values.occupiedHigh),
            occ_ideal: parseFloat(values.occupiedIdeal),
            un_occ_high: parseFloat(values.unOccupiedHigh),
            precool_time: values.precoolTime,
            un_occ_ideal: parseFloat(values.unOccupiedIdeal),
            precool_peak_time: values.precoolPeakTime,
            precool_peak_start: values.precoolPeakStart === 'Yes',
            optimal_precool_start: values.optimalPrecoolStart === 'Yes'
          },
          current_temp: data?.dlc3DeviceSettings.current_temp,
          fan_settings: {
            fan_mode: values.fanMode,
            refresh_period: values.refreshPeriod,
            fan_operation_mode: values.fanOperationMode,
            recirculation_minutes_on: values.recirculationMinutesOn
          },
          warm_setting: {
            occ_ideal: parseFloat(values.occupiedIdealWarm),
            preheat_time: values.preheatTimeWarm,
            un_occ_ideal: parseFloat(values.unOccupiedIdealWarm),
            optimal_preheat_start: values.optimalPreheatStartWarm === 'Yes'
          },
          dlc_unit_type: values.dlcUnitType,
          relay_enabled: data?.dlc3DeviceSettings.relay_enabled,
          supply_sensor: {
            enabled: values.supplySensorEnabled === 'Yes',
            cut_in_cool: parseFloat(values.cutInCool),
            cut_in_heat: parseFloat(values.cutInHeat),
            current_temp: data?.dlc3DeviceSettings.supply_sensor.current_temp,
            cut_off_cool: parseFloat(values.cutOffCool),
            cut_off_heat: parseFloat(values.cutOffHeat),
            cool_alarm_delta: data?.dlc3DeviceSettings.supply_sensor.cool_alarm_delta,
            heat_alarm_delta: data?.dlc3DeviceSettings.supply_sensor.heat_alarm_delta,
            cool_current_time: data?.dlc3DeviceSettings.supply_sensor.cool_current_time,
            heat_current_time: data?.dlc3DeviceSettings.supply_sensor.heat_current_time
          },
          service_parser: {
            optimal_start_service: data?.dlc3DeviceSettings.service_parser.optimal_start_service,
            demand_manager_service: data?.dlc3DeviceSettings.service_parser.demand_manager_service,
            power_evaluation_service: data?.dlc3DeviceSettings.service_parser.power_evaluation_service,
            occupancy_scheduler_service: data?.dlc3DeviceSettings.service_parser.occupancy_scheduler_service,
            temperature_control_service: data?.dlc3DeviceSettings.service_parser.temperature_control_service
          },
          previous_status: data?.dlc3DeviceSettings.previous_status,
          unit_setup_type: values.unitSetupType,
          occupancy_setting: {
            monday: {
              end_time: values.occupancySetting.monday.end_time,
              schedule: values.occupancySetting.monday.schedule,
              start_time: values.occupancySetting.monday.start_time
            },
            tuesday: {
              end_time: values.occupancySetting.tuesday.end_time,
              schedule: values.occupancySetting.tuesday.schedule,
              start_time: values.occupancySetting.tuesday.start_time
            },
            wednesday: {
              end_time: values.occupancySetting.wednesday.end_time,
              schedule: values.occupancySetting.wednesday.schedule,
              start_time: values.occupancySetting.wednesday.start_time
            },
            thursday: {
              end_time: values.occupancySetting.thursday.end_time,
              schedule: values.occupancySetting.thursday.schedule,
              start_time: values.occupancySetting.thursday.start_time
            },
            friday: {
              end_time: values.occupancySetting.friday.end_time,
              schedule: values.occupancySetting.friday.schedule,
              start_time: values.occupancySetting.friday.start_time
            },
            saturday: {
              end_time: values.occupancySetting.saturday.end_time,
              schedule: values.occupancySetting.saturday.schedule,
              start_time: values.occupancySetting.saturday.start_time
            },
            sunday: {
              end_time: values.occupancySetting.sunday.end_time,
              schedule: values.occupancySetting.sunday.schedule,
              start_time: values.occupancySetting.sunday.start_time
            }
          },
          override_settings: {
            override_end: values.overRideEnd,
            override_start: values.overRideStart,
            override_status: values.overRideStatus === 'Yes',
            override_temp_value: parseFloat(values.overRideTemperatureValue)
          },
          power_information: {
            quantity: data?.dlc3DeviceSettings.power_information.quantity,
            total_power: data?.dlc3DeviceSettings.power_information.total_power,
            power_calculation: data?.dlc3DeviceSettings.power_information.power_calculation,
            motorized_economizer: data?.dlc3DeviceSettings.power_information.motorized_economizer,
            cooling_power_information: {
              phase: values.phase,
              volts: Number(values.volts),
              comp1_kw: parseFloat(values.comp1Kw),
              comp2_kw: parseFloat(values.comp2Kw),
              comp3_kw: parseFloat(values.comp3Kw),
              comp1_amp: parseFloat(values.comp1Amp),
              comp2_amp: parseFloat(values.comp2Amp),
              comp3_amp: parseFloat(values.comp3Amp),
              difference: data?.dlc3DeviceSettings.power_information.cooling_power_information.difference,
              compute_power: values.computePower === 'Yes',
              decompression_time: Number(values.decompressionTime),
              cooling_multi_stage_capable: values.coolingMultiStageCapable === 'Yes'
            },
            heating_power_information: {
              type: values.type,
              stage1_kw: parseFloat(values.stage1Kw),
              stage2_kw: parseFloat(values.stage2Kw),
              stage1_btu: values.stage1Btu,
              stage2_btu: values.stage2Btu,
              use_remote_sensor: data?.dlc3DeviceSettings.power_information.heating_power_information.use_remote_sensor,
              remote_calibration_factor: data?.dlc3DeviceSettings.power_information.heating_power_information.remote_calibration_factor,
              heating_multi_stage_capable: values.heatingMultiStageCapable === 'Yes',
              internal_calibration_factor: data?.dlc3DeviceSettings.power_information.heating_power_information.internal_calibration_factor
            }
          },
          temp_switch_params: {
            mode: data?.dlc3DeviceSettings.temp_switch_params.mode,
            fan_delay: values.fanDelay,
            hysterisis: parseFloat(values.hysterisis),
            switch_delta: parseFloat(values.switchDelta),
            heat_hi_limit: parseFloat(values.highHeatLimit),
            cool_low_limit: parseFloat(values.coolLowLimit),
            min_switch_time: parseFloat(values.minimumSwitchTime),
            decompression_time: values.decompressionTime,
            short_cycling_protection_time: values.shortCyclingProtectionTime
          },
          defect_current_temp: data?.dlc3DeviceSettings.defect_current_temp,
          debugger_mode: values.debuggerMode === 'Yes',
          debugger_relay_status: values.debuggerRelayStatus,
          alert_setting: {
            temperature_alert: {
              cold_limit: values.coldLimit,
              warm_limit: values.warmLimit,
              temp_alert_delay: values.tempAlertDelay,
              status: values.status === 'Yes'
            }
          },
          aux_settings: {
            aux_status: values.aux_status ?? false,
            aux_delta: Number(values.aux_delta ?? 2)
          }
        }
      };

      // Generate description for activity log
      const previous = data?.dlc3DeviceSettings;
      const changesArr = getDlc3UnitSettingChanges(
        { data: previous },
        { data: updateSettingsPayload.data },
        dlc3UnitSettingFieldsToCompare
      );
      const description = changesArr
        .map(
          (change: any) =>
            `${change.label} changed from "${change.oldValue}" to "${change.newValue}"` + (change.subform ? ` (${change.subform})` : '')
        )
        .join('; ');

      setChanges(changesArr);
      setActiveStep(stepSchemas.length - 1);
      if (shouldUpdate) {
        await updateSettings({
          user: {
            firstName: user?.firstName ?? '',
            lastName: user?.lastName ?? ''
          },
          payload: updateSettingsPayload,
          previous,
          description
        });
      }

      actions.setErrors({});
      setAllErrors({});
      setErrorIndex(null);
    } catch (err: any) {
      const errors = err.inner?.reduce((acc: any, curr: any) => {
        acc[curr.path] = curr.message;
        return acc;
      }, {});
      if (errors) {
        setAllErrors(errors);
        actions.setErrors(errors);
        // Find the first step that has an error
        const stepWithError = stepSchemas.findIndex((schema) => {
          // @ts-expect-error: Ignoring until types been added.
          const schemaFields = Object.keys(schema?.describe().fields); // Get schema field names
          return Object.keys(errors).some((key) => schemaFields.includes(key));
        });

        if (stepWithError !== -1) {
          setActiveStep(stepWithError);
          setErrorIndex(stepWithError);
        }
      }
    }
  };

  const formatOccupancyHrs = () => {
    const occupancy = data.dlc3DeviceSettings.occupancy_setting;
    if (!occupancy) {
      return [];
    }

    const allSchedules = Object.entries(occupancy).flatMap(([day, dayObj]: [string, any]) =>
      (dayObj?.schedule || []).filter(Boolean).map((s: any) => ({
        temp: s?.temp,
        end_time: s?.end_time ?? '',
        start_time: s?.start_time ?? '',
        description: s?.description ?? '',
        uuid: s?.uuid ?? '',
        day,
        row_id: s?.rowId ?? s?.row_id ?? 0,
        created_at: s?.createdAt ?? s?.created_at ?? null
      }))
    );

    return allSchedules;
  };

  const formik = useFormik({
    initialValues: {
      aux_settings: {
        aux_status: data.dlc3DeviceSettings.aux_settings?.aux_status ?? false
      },
      aux_delta: String(data.dlc3DeviceSettings.aux_settings?.aux_delta ?? 2),
      dlcUnitType: data.dlc3DeviceSettings.dlc_unit_type,
      unitSetupType: data.dlc3DeviceSettings.unit_setup_type,
      mode: data.dlc3DeviceSettings.mode,
      overRideEnd: data.dlc3DeviceSettings.override_settings.override_end,
      overRideStart: data.dlc3DeviceSettings.override_settings.override_start,
      overRideStatus: data.dlc3DeviceSettings.override_settings.override_status ? 'Yes' : 'No',
      overRideTemperatureValue: data.dlc3DeviceSettings.override_settings.override_temp_value,
      coolingMultiStageCapable: data.dlc3DeviceSettings.power_information.cooling_power_information.cooling_multi_stage_capable
        ? 'Yes'
        : 'No',
      volts: data.dlc3DeviceSettings.power_information.cooling_power_information.volts,
      phase: data.dlc3DeviceSettings.power_information.cooling_power_information.phase,
      decompressionTime: data.dlc3DeviceSettings.power_information.cooling_power_information.decompression_time,
      computePower: data.dlc3DeviceSettings.power_information.cooling_power_information.compute_power ? 'Yes' : 'No',
      comp1Amp: data.dlc3DeviceSettings.power_information.cooling_power_information.comp1_amp,
      comp2Amp: data.dlc3DeviceSettings.power_information.cooling_power_information.comp2_amp,
      comp3Amp: data.dlc3DeviceSettings.power_information.cooling_power_information.comp3_amp,
      comp1Kw: data.dlc3DeviceSettings.power_information.cooling_power_information.comp1_kw,
      comp2Kw: data.dlc3DeviceSettings.power_information.cooling_power_information.comp2_kw,
      comp3Kw: data.dlc3DeviceSettings.power_information.cooling_power_information.comp3_kw,
      heatingMultiStageCapable: data.dlc3DeviceSettings.power_information.heating_power_information.heating_multi_stage_capable
        ? 'Yes'
        : 'No',
      type: data.dlc3DeviceSettings.power_information.heating_power_information.type,
      stage1Kw: data.dlc3DeviceSettings.power_information.heating_power_information.stage1_kw,
      stage2Kw: data.dlc3DeviceSettings.power_information.heating_power_information.stage2_kw,
      stage1Btu: data.dlc3DeviceSettings.power_information.heating_power_information.stage1_btu,
      stage2Btu: data.dlc3DeviceSettings.power_information.heating_power_information.stage2_btu,
      useRemoteSensor: data.dlc3DeviceSettings.power_information.heating_power_information.use_remote_sensor ? 'Yes' : 'No',
      remoteCalibrationFactor: data.dlc3DeviceSettings.power_information.heating_power_information.remote_calibration_factor,
      internalCalibrationFactor: data.dlc3DeviceSettings.power_information.heating_power_information.internal_calibration_factor,
      occupancySetting: data.dlc3DeviceSettings.occupancy_setting,
      supplySensorEnabled: data.dlc3DeviceSettings.supply_sensor.enabled ? 'Yes' : 'No',
      cutOffCool: data.dlc3DeviceSettings.supply_sensor.cut_off_cool,
      cutOffHeat: data.dlc3DeviceSettings.supply_sensor.cut_off_heat,
      cutInCool: data.dlc3DeviceSettings.supply_sensor.cut_in_cool,
      cutInHeat: data.dlc3DeviceSettings.supply_sensor.cut_in_heat,
      occupiedLow: data.dlc3DeviceSettings.cool_setting.occ_low,
      occupiedHigh: data.dlc3DeviceSettings.cool_setting.occ_high,
      occupiedIdeal: data.dlc3DeviceSettings.cool_setting.occ_ideal,
      unOccupiedIdeal: data.dlc3DeviceSettings.cool_setting.un_occ_ideal,
      unOccupiedHigh: data.dlc3DeviceSettings.cool_setting.un_occ_high,
      optimalPrecoolStart: data.dlc3DeviceSettings.cool_setting.optimal_precool_start ? 'Yes' : 'No',
      precoolPeakStart: data.dlc3DeviceSettings.cool_setting.precool_peak_start ? 'Yes' : 'No',
      precoolTime: data.dlc3DeviceSettings.cool_setting.precool_time,
      precoolPeakTime: data.dlc3DeviceSettings.cool_setting.precool_peak_time,
      occupiedIdealWarm: data.dlc3DeviceSettings.warm_setting.occ_ideal,
      unOccupiedIdealWarm: data.dlc3DeviceSettings.warm_setting.un_occ_ideal,
      optimalPreheatStartWarm: data.dlc3DeviceSettings.warm_setting.optimal_preheat_start ? 'Yes' : 'No',
      preheatTimeWarm: data.dlc3DeviceSettings.warm_setting.preheat_time,
      fanMode: data.dlc3DeviceSettings.fan_settings.fan_mode,
      fanOperationMode: data.dlc3DeviceSettings.fan_settings.fan_operation_mode,
      recirculationMinutesOn: data.dlc3DeviceSettings.fan_settings.recirculation_minutes_on,
      refreshPeriod: data.dlc3DeviceSettings.fan_settings.refresh_period,
      switchDelta: data.dlc3DeviceSettings.temp_switch_params.switch_delta,
      minimumSwitchTime: data.dlc3DeviceSettings.temp_switch_params.min_switch_time,
      shortCyclingProtectionTime: data.dlc3DeviceSettings.temp_switch_params.short_cycling_protection_time,
      fanDelay: data.dlc3DeviceSettings.temp_switch_params.fan_delay,
      hysterisis: data.dlc3DeviceSettings.temp_switch_params.hysterisis,
      highHeatLimit: data.dlc3DeviceSettings.temp_switch_params.heat_hi_limit,
      coolLowLimit: data.dlc3DeviceSettings.temp_switch_params.cool_low_limit,
      schedules: formatOccupancyHrs(),
      coldLimit: data.dlc3DeviceSettings.alert_setting?.temperature_alert.cold_limit,
      warmLimit: data.dlc3DeviceSettings.alert_setting?.temperature_alert.warm_limit,
      tempAlertDelay: data.dlc3DeviceSettings.alert_setting?.temperature_alert.temp_alert_delay,
      status: data.dlc3DeviceSettings.alert_setting?.temperature_alert.status ? 'Yes' : 'No',
      debuggerMode: data.dlc3DeviceSettings.debugger_mode ? 'Yes' : 'No',
      debuggerRelayStatus: data.dlc3DeviceSettings.debugger_relay_status
    },
    validationSchema: stepSchemas[activeStep],
    validateOnChange: false,
    validateOnBlur: false,
    onSubmit: handleNext
  });

  const { handleSubmit, errors, values } = formik;

  const mergedErrors = { ...allErrors, ...errors };

  // step options
  const steps = [
    'Unit Config',
    'Override',
    'Supply Sensor Settings',
    'Temperature Settings',
    'Temperature variables',
    'Fan Settings',
    'Power Settings',
    'Service Option',
    'Alert Settings',
    'Occupancy Hours',
    'Settings Preview'
  ];

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return <UnitConfigForm formik={formik} errors={mergedErrors} />;
      case 1:
        return <OverrideForm formik={formik} errors={mergedErrors} />;
      case 2:
        return <SupplySensorSettingForm formik={formik} errors={mergedErrors} />; // supply sensor setting
      case 3:
        return <TemperatureSettingForm formik={formik} errors={mergedErrors} />; // temp setting
      case 4:
        return <TemperatureVariableForm formik={formik} errors={mergedErrors} />; // temp variables
      case 5:
        return <FanSettingForm formik={formik} errors={mergedErrors} />; // power setting
      case 6:
        return <PowerSettingsForm formik={formik} errors={mergedErrors} />; // occupancy hrs
      case 7:
        return <DebuggerOptionsForm formik={formik} errors={mergedErrors} />; // debugger options
      case 8:
        return <TemperatureAlarmForm formik={formik} errors={mergedErrors} />; // alert settings
      case 9:
        return <OccupiedHours formik={formik} errors={mergedErrors} initialValues={data.dlc3DeviceSettings.occupancy_setting} />; // occupancy hrs
      case 10:
        return <SettingsPreview changes={changes} />; // preview
      default:
        throw new Error('Unknown step');
    }
  };

  return (
    <MainCard>
      <Stepper activeStep={activeStep} sx={{ pt: 3, pb: 5 }}>
        {steps.map((label, index) => {
          const labelProps: { error?: boolean; optional?: ReactNode } = {};

          if (index === errorIndex) {
            labelProps.error = true;
          }

          return (
            <Step key={label} onClick={() => setActiveStep(index)} style={{ cursor: 'pointer' }}>
              <StepLabel {...labelProps}>{label}</StepLabel>
            </Step>
          );
        })}
      </Stepper>
      <>
        {activeStep === steps.length ? (
          <>
            <Stack direction="row" justifyContent="flex-end">
              <AnimateButton>
                <Button
                  variant="contained"
                  color="error"
                  onClick={() => {
                    setActiveStep(0);
                  }}
                  sx={{ my: 3, ml: 1 }}
                >
                  Reset
                </Button>
              </AnimateButton>
            </Stack>
          </>
        ) : (
          <>
            {getStepContent(activeStep)}
            <Stack direction="row" justifyContent={'flex-end'}>
              {activeStep !== 0 && (
                <Button onClick={handleBack} sx={{ my: 3, ml: 1 }}>
                  Back
                </Button>
              )}

              <AnimateButton>
                {activeStep < steps.length - 1 && (
                  <Button
                    variant="outlined"
                    sx={{ my: 3, ml: 1 }}
                    type="submit"
                    onClick={() => {
                      handleSubmit();
                    }}
                  >
                    Next
                  </Button>
                )}
              </AnimateButton>

              <AnimateButton>
                {activeStep === stepSchemas.length - 1 ? (
                  <Button
                    variant="contained"
                    type="submit"
                    onClick={() => handleSaveSettings(values, formik, true)}
                    sx={{ my: 3, ml: 1 }}
                    disabled={changes.length == 0 || updateSettingsLoading}
                  >
                    Confirm Settings
                  </Button>
                ) : (
                  <Button variant="contained" type="submit" onClick={() => handleSaveSettings(values, formik)} sx={{ my: 3, ml: 1 }}>
                    Save Settings
                  </Button>
                )}
              </AnimateButton>
            </Stack>
          </>
        )}
      </>
    </MainCard>
  );
};

export default Dlc3UnitSettings;
