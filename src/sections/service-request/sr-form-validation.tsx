import * as Yup from 'yup';

export const SRSchema = Yup.object().shape({
  title: Yup.string().max(255, 'Service Request Title cannot exceed 255 characters').required('Service Request Title is required!'),
  description: Yup.string().required('Message is required!'),
  costEstimate: Yup.number()
    .typeError('Value must be a number')
    .min(0, 'Value cannot be negative')
    .max(1000000, 'Cost estimate cannot exceed 1,000,000'),
  emailRecipients: Yup.array()
    .of(
      Yup.object().shape({
        name: Yup.string().max(50, 'Name cannot exceed 255 characters').required('Name is required'),
        email: Yup.string().email('Please enter a valid email address').required('Email is required')
      })
    )
    .min(1, 'At least one email recipient is required')
});
