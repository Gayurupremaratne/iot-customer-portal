import * as Yup from 'yup';

export const HolidayFormSchema = Yup.object().shape({
  description: Yup.string()
    .trim()
    .max(255, 'Description must be at most 255 characters')
    .matches(/.*\S.*/, 'Description cannot be just spaces')
    .required('Description is required'),
  type: Yup.string().trim().required('Type is required'),
  holidayTemplateId: Yup.string().trim().uuid('Invalid template ID').required('Holiday template ID is required'),
  startDate: Yup.string().trim().required('Start date is required'),
  endDate: Yup.string()
    .trim()
    .nullable()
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
        return this.createError({ message: 'Day(s) is required' });
      }
      if (type === 'WEEKLY' && !value) {
        return this.createError({ message: 'Day(s) is required' });
      }
      if (type === 'MONTHLY' && Array.isArray(value) && value.length === 0) {
        return this.createError({ message: 'Day(s) is required' });
      }

      return true;
    }),
  dayOfMonth: Yup.number()
    .integer('Cannot have decimals')
    .typeError('Day must be a number')
    .min(1, 'Day should be at least 1')
    .max(31, 'Day should be more than 31')
    .nullable()
    .test('dayOfMonth-required', 'Day is required', function (value) {
      const { type, dayOfWeek } = this.parent;
      if ((type === 'MONTHLY' && !dayOfWeek && value == null) || (type === 'YEARLY' && !dayOfWeek && value == null)) {
        return false;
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
