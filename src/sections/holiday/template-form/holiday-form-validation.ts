import * as Yup from 'yup';

export const HolidayFormSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .max(100, 'Template Name must be at most 100 characters')
    .matches(/.*\S.*/, 'Template Name cannot be just spaces')
    .required('Template Name is required'),
  organizationId: Yup.string().max(255).required('Organization is required')
});
