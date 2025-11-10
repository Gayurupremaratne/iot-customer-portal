import { RoleType } from 'types/user';
import * as Yup from 'yup';

export const UserSchema = Yup.object().shape({
  firstName: Yup.string().trim().max(255, 'First Name must not exceed 255 characters').required('First Name is required'),
  lastName: Yup.string().trim().max(255, 'Last Name must not exceed 255 characters').required('Last Name is required'),
  organizationId: Yup.string().max(255).required('Organization is required'),
  email: Yup.string().email('Email must be a valid email').required('Email is required'),
  roleId: Yup.string().required('Role is required'),
  status: Yup.string().optional().nullable(),
  siteIds: Yup.array().when('roleId', {
    is: (roleId: string) => {
      const roleIdNum = Number(roleId);
      return roleIdNum !== RoleType.root && roleIdNum !== RoleType.admin && roleIdNum !== RoleType['site-owner'];
    },
    then: (schema) => schema.min(1, 'At least one site must be selected for this role').required('Sites are required for this role'),
    otherwise: (schema) => schema.optional()
  })
});
