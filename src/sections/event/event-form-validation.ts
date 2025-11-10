import { parseTime } from 'utils/converter';
import * as Yup from 'yup';

export const EventFormSchema = Yup.object().shape({
  description: Yup.string()
    .trim()
    .matches(/.*\S.*/, 'Description cannot be just spaces')
    .max(200, 'Description cannot exceed 200 characters')
    .required('Description is required'),
  type: Yup.string().trim().required('Type is required'),
  unitId: Yup.number().required('Unit is required'),
  setTemp: Yup.number()
    .required('Temperature is required')
    .typeError('Must be a number')
    .min(60, 'Temperature should be atleast 60')
    .max(80, 'Temperature should be less than 81'),
  startTime: Yup.string().required('Start Time is required'),
  endTime: Yup.string()
    .required('End Time is required')
    .test('is-after-start', 'End time must be after start time', function (value) {
      return parseTime(value) > parseTime(this.parent.startTime);
    }),
  startDate: Yup.string().trim().required('Start Date is required'),
  endDate: Yup.string()
    .trim()
    .required('End Date is required')
    .test('is-after-start', 'End date must be after start date', function (value) {
      const { startDate } = this.parent;
      if (!startDate || !value) {
        return true;
      } // Skip validation if either field is missing
      return new Date(value) > new Date(startDate);
    }),
  interval: Yup.number()
    .integer('Cannot have decimals')
    .typeError('Must be a number')
    .nullable()
    .test('interval-required', function (value) {
      const { type, dayOfWeek } = this.parent;

      const errorMessages: Record<string, string> = {
        DAILY: 'Day is required',
        WEEKLY: 'Week is required',
        MONTHLY: 'Month is required',
        YEARLY: 'Year is required'
      };

      if (
        (type === 'DAILY' && !dayOfWeek && value == null) ||
        (type === 'WEEKLY' && value == null) ||
        (type === 'MONTHLY' && !dayOfWeek && value == null) ||
        (type === 'MONTHLY' && dayOfWeek && value == null) ||
        (type === 'YEARLY' && value == null)
      ) {
        return this.createError({ message: errorMessages[type] || 'Interval is required' });
      }

      if (value != null) {
        switch (type) {
          case 'DAILY':
            if (value < 1) {
              return this.createError({ message: 'Must be at least 1' });
            }
            if (value > 31) {
              return this.createError({ message: 'Must be less than or equal to 31' });
            }
            break;
          case 'WEEKLY':
            if (value < 1) {
              return this.createError({ message: 'Must be at least 1' });
            }
            if (value > 4) {
              return this.createError({ message: 'Must be less than or equal to 4' });
            }
            break;
          case 'MONTHLY':
            if (value < 1) {
              return this.createError({ message: 'Must be at least 1' });
            }
            if (value > 12) {
              return this.createError({ message: 'Must be less than or equal to 12' });
            }
            break;
          case 'YEARLY':
            if (value < 1) {
              return this.createError({ message: 'Must be at least 1' });
            }
            break;
          default:
            break;
        }
      }

      return true;
    }),
  dayOfWeek: Yup.array()
    .nullable()
    .of(Yup.string().oneOf(['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']))
    .test('day-of-week-required', function (value) {
      const { type, interval } = this.parent;

      if (type === 'DAILY' && interval !== null && !value) {
        return true;
      }
      if (type === 'YEARLY' && Array.isArray(value) && value.length === 0) {
        return true;
      }
      if (type === 'WEEKLY' && Array.isArray(value) && value.length === 0) {
        return this.createError({ message: 'Day(s) required' });
      }
      if (type === 'WEEKLY' && !value) {
        return this.createError({ message: 'Day(s) required' });
      }
      if (type === 'MONTHLY' && Array.isArray(value) && value.length === 0) {
        return this.createError({ message: 'Day(s) required' });
      }

      return true;
    }),
  dayOfMonth: Yup.number()
    .integer('Cannot have decimals')
    .typeError('Day must be a number')
    .min(1, 'Day should be at least 1')
    .max(31, 'Day should be less than or equal to 31')
    .nullable()
    .test('dayOfMonth-required', 'Day is required', function (value) {
      const { type, dayOfWeek } = this.parent;
      if ((type === 'MONTHLY' && !dayOfWeek && value == null) || (type === 'YEARLY' && !dayOfWeek && value == null)) {
        return false;
      }
      return true;
    })
    .test('dayOfMonth-valid', 'Invalid day for selected month', function (value) {
      const { month } = this.parent;

      if (value == null || !month) {
        return true;
      }

      const thirtyDayMonths = ['APRIL', 'JUNE', 'SEPTEMBER', 'NOVEMBER'];
      const monthUpper = month.toUpperCase();

      if (monthUpper === 'FEBRUARY') {
        const year = new Date().getFullYear(); // or use startDate's year if available
        const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        return value <= (isLeap ? 29 : 28);
      }

      if (thirtyDayMonths.includes(monthUpper)) {
        return value <= 30;
      }

      return true;
    }),
  weekOfMonth: Yup.number()
    .integer('Cannot have decimals')
    .typeError('Week must be a number')
    .nullable()
    .test('weekOfMonth-required', 'Week is required', function (value) {
      const { type, dayOfWeek } = this.parent;
      if ((type === 'MONTHLY' || type === 'YEARLY') && dayOfWeek && value == null) {
        return false;
      }
      return true;
    }),
  month: Yup.string()
    .nullable()
    .test('month-required', 'Month is required', function (value) {
      const { type } = this.parent;
      if (type === 'YEARLY' && value == null) {
        return false;
      }
      return true;
    })
});
