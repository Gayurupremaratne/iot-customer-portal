import * as Yup from 'yup';

export const ConfigurationSchema = Yup.object().shape({
  emailEnabledUserIds: Yup.array().of(Yup.string()),
  smsEnabledUserIds: Yup.array().of(Yup.string()),
  isEmailEnabled: Yup.boolean(),
  isSMSEnabled: Yup.boolean(),
  upperThreshold: Yup.number()
    .required('Upper Threshold is required')
    .test('is-greater', 'Upper Threshold must be greater than Lower Threshold', function (value) {
      const lowerThreshold = this.parent.lowerThreshold;
      return value > lowerThreshold;
    }),
  lowerThreshold: Yup.number()
    .required('Lower Threshold is required')
    .test('is-less', 'Lower Threshold must be less than Upper Threshold', function (value) {
      const upperThreshold = this.parent.upperThreshold;
      return value < upperThreshold;
    }),
  upperThresholdBuffer: Yup.number().required('Upper Threshold Buffer is required').min(0, 'Upper Threshold Buffer must be greater than 0'),
  lowerThresholdBuffer: Yup.number().required('Lower Threshold Buffer is required').min(0, 'Lower Threshold Buffer must be greater than 0'),
  createdAt: Yup.string().required('Created At is required'),
  updatedAt: Yup.string().required('Updated At is required')
});
