import * as Yup from 'yup';
import { SmartSocketFormData } from 'types/smart-socket';

export const ScheduleFormValidation = Yup.object().shape({
  enableSchedule: Yup.boolean().required('Enable schedule is required'),

  turnOnTime: Yup.string().when('enableSchedule', {
    is: true,
    then: (schema) =>
      schema
        .required('Turn on time is required when schedule is enabled')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)')
        .test('valid-time', 'Invalid time format', function (value) {
          if (!value) {
            return false;
          }
          const [hours, minutes] = value.split(':').map(Number);
          return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
        }),
    otherwise: (schema) => schema.notRequired()
  }),

  turnOffTime: Yup.string().when('enableSchedule', {
    is: true,
    then: (schema) =>
      schema
        .required('Turn off time is required when schedule is enabled')
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)')
        .test('valid-time', 'Invalid time format', function (value) {
          if (!value) {
            return false;
          }
          const [hours, minutes] = value.split(':').map(Number);
          return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
        })
        .test('different-from-turn-on', 'Turn off time must be different from turn on time', function (value) {
          const { turnOnTime } = this.parent;
          return !value || !turnOnTime || value !== turnOnTime;
        }),
    otherwise: (schema) => schema.notRequired()
  }),

  dailyResetTime: Yup.string().when('enableSchedule', {
    is: true,
    then: (schema) =>
      schema
        .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:MM)')
        .test('valid-time', 'Invalid time format', function (value) {
          if (!value) {
            return true;
          } // Optional field
          const [hours, minutes] = value.split(':').map(Number);
          return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
        })
        .test('different-from-other-times', 'Daily reset time must be different from turn on/off times', function (value) {
          if (!value) {
            return true;
          } // Optional field
          const { turnOnTime, turnOffTime } = this.parent;
          return value !== turnOnTime && value !== turnOffTime;
        }),
    otherwise: (schema) => schema.notRequired()
  })
});

// Additional validation for time conflicts
export const validateTimeConflicts = (values: SmartSocketFormData): Record<string, string> => {
  const errors: Record<string, string> = {};

  if (!values.enableSchedule) {
    return errors;
  }

  const { turnOnTime, turnOffTime, dailyResetTime } = values;

  // Check if turn on and turn off times are the same
  if (turnOnTime && turnOffTime && turnOnTime === turnOffTime) {
    errors.turnOffTime = 'Turn off time must be different from turn on time';
  }

  // Check if daily reset time conflicts with other times
  if (dailyResetTime) {
    if (dailyResetTime === turnOnTime) {
      errors.dailyResetTime = 'Daily reset time must be different from turn on time';
    }
    if (dailyResetTime === turnOffTime) {
      errors.dailyResetTime = 'Daily reset time must be different from turn off time';
    }
  }

  // Check if turn on time is after turn off time (crossing midnight)
  if (turnOnTime && turnOffTime) {
    const [onHours, onMinutes] = turnOnTime.split(':').map(Number);
    const [offHours, offMinutes] = turnOffTime.split(':').map(Number);

    const onTimeMinutes = onHours * 60 + onMinutes;
    const offTimeMinutes = offHours * 60 + offMinutes;

    // Allow crossing midnight (turn on at 22:00, turn off at 08:00)
    // But warn if times are too close together
    if (onTimeMinutes > offTimeMinutes) {
      const timeDiff = 24 * 60 - onTimeMinutes + offTimeMinutes;
      if (timeDiff < 30) {
        // Less than 30 minutes
        errors.turnOffTime = 'Turn off time should be at least 30 minutes after turn on time';
      }
    } else {
      const timeDiff = offTimeMinutes - onTimeMinutes;
      if (timeDiff < 30) {
        // Less than 30 minutes
        errors.turnOffTime = 'Turn off time should be at least 30 minutes after turn on time';
      }
    }
  }

  return errors;
};

// Validation for energy threshold settings
export const EnergyThresholdValidation = Yup.object().shape({
  energyThreshold: Yup.number()
    .min(0, 'Energy threshold must be positive')
    .max(1000, 'Energy threshold cannot exceed 1000 kWh')
    .test('decimal-places', 'Energy threshold can have at most 2 decimal places', function (value) {
      if (!value) {
        return true;
      }
      return Number.isInteger(value * 100);
    })
});

// Validation for socket settings
export const SocketSettingsValidation = Yup.object().shape({
  autoRefresh: Yup.boolean().required('Auto refresh setting is required'),
  refreshInterval: Yup.number()
    .min(5, 'Refresh interval must be at least 5 seconds')
    .max(3600, 'Refresh interval cannot exceed 1 hour')
    .required('Refresh interval is required'),
  notifications: Yup.boolean().required('Notification setting is required'),
  energyAlerts: Yup.boolean().required('Energy alerts setting is required'),
  energyThreshold: Yup.number()
    .min(0, 'Energy threshold must be positive')
    .max(1000, 'Energy threshold cannot exceed 1000 kWh')
    .test('decimal-places', 'Energy threshold can have at most 2 decimal places', function (value) {
      if (!value) {
        return true;
      }
      return Number.isInteger(value * 100);
    })
});

export default ScheduleFormValidation;
