import * as Yup from 'yup';

export const RoleSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .matches(/\S/, 'Name cannot be empty or just spaces')
    .max(255, 'Name cannot exceed 255 characters')
    .required('Name is required'),
  organizationId: Yup.string().max(255).required('Organization is required'),
  permissionIds: Yup.array().min(1, 'At least one permission is required')
});
