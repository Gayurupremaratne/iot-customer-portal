import { parseTime } from 'utils/converter';
import * as yup from 'yup';

export const overrideValidationSchema = yup.object({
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
