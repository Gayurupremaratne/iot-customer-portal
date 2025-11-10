import { DropDownProps } from 'types/common';

export const cmmsStatusOptions: DropDownProps[] = [
  { value: 'CREATED', label: 'CREATED' },
  { value: 'ASSIGNED', label: 'ASSIGNED' },
  { value: 'ACKNOWLEDGED', label: 'ACKNOWLEDGED' },
  { value: 'REJECTED', label: 'REJECTED' },
  { value: 'CHECKED_IN', label: 'CHECKED_IN' },
  { value: 'RESOLVED', label: 'RESOLVED' },
  { value: 'VERIFICATION_PENDING', label: 'VERIFICATION_PENDING' },
  { value: 'VERIFIED', label: 'VERIFIED' },
  { value: 'CHECKED_OUT', label: 'CHECKED_OUT' },
  { value: 'COMPLETED', label: 'COMPLETED' }
];
