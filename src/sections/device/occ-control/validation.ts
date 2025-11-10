import * as Yup from 'yup';

function extractTimeFromCron(cron: string): string {
  const [minute, hour] = cron.split(' ');
  return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
}

function isIntervalValid(startAt: string, endAt: string): boolean {
  const [startHour, startMinute] = startAt.split(':').map(Number);
  const [endHour, endMinute] = endAt.split(':').map(Number);

  const startTotalMinutes = startHour * 60 + startMinute;
  const endTotalMinutes = endHour * 60 + endMinute;

  return endTotalMinutes - startTotalMinutes >= 5;
}

export const occScheduleValidationSchema = Yup.lazy(() =>
  Yup.object().shape({
    schedule: Yup.object().shape({
      monday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      tuesday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      wednesday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      thursday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      friday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      saturday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      }),
      sunday: Yup.object().shape({
        startAt: Yup.string().nullable(),
        endAt: Yup.string()
          .nullable()
          .test('is-greater', 'End time must be later than start time', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return startTime < endTime;
            }
            return true;
          })
          .test('is-interval-valid', 'The interval between start and end time must be at least 5 minutes', function (value) {
            const { startAt } = this.parent;
            if (startAt && value) {
              const startTime = extractTimeFromCron(startAt);
              const endTime = extractTimeFromCron(value);
              return isIntervalValid(startTime, endTime);
            }
            return true;
          }),
        occTemp: Yup.number().required('Occupied temperature is required').typeError('Occupied temperature must be a number'),
        unOccTemp: Yup.number().required('Unoccupied temperature is required').typeError('Unoccupied temperature must be a number'),
        occMode: Yup.string().required('Occupied mode is required'),
        unOccMode: Yup.string().required('Unoccupied mode is required')
      })
    })
  })
);
