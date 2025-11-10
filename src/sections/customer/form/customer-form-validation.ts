import * as Yup from 'yup';

export const CustomerSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .matches(/.*\S.*/, 'Customer name cannot be just spaces')
    .max(255)
    .required('Customer name is required'),
  status: Yup.string().nullable().optional(),
  groupId: Yup.string().optional()
});
