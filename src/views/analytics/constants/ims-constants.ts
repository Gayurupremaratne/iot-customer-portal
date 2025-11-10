import { DropDownProps } from 'types/common';

export const imsStatusOptions: DropDownProps[] = [
  { value: 'CREATED', label: 'CREATED' },
  { value: 'CUSTOMER_VALIDATION_IN_PROGRESS', label: 'CUSTOMER_VALIDATION_IN_PROGRESS' },
  { value: 'CUSTOMER_VALIDATION_COMPLETE', label: 'CUSTOMER_VALIDATION_COMPLETE' },
  { value: 'CUSTOMER_PROTECTION_ACTION_IN_PROGRESS', label: 'CUSTOMER_PROTECTION_ACTION_IN_PROGRESS' },
  { value: 'CUSTOMER_PROTECTION_ACTION_COMPLETE', label: 'CUSTOMER_PROTECTION_ACTION_COMPLETE' },
  { value: 'RESOLUTION_IN_PROGRESS', label: 'RESOLUTION_IN_PROGRESS' },
  { value: 'RESOLUTION_COMPLETE', label: 'RESOLUTION_COMPLETE' },
  { value: 'REJECT', label: 'REJECT' },
  { value: 'CHECKED_OUT', label: 'CHECKED_OUT' },
  { value: 'END', label: 'END' }
];

export enum TimelineStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  UNDER_REVIEW = 'UNDER_REVIEW',
  RESOLVED = 'RESOLVED',
  ASSIGNED = 'ASSIGNED'
}

export const TimelineStatusLabels = {
  [TimelineStatus.OPEN]: 'Open',
  [TimelineStatus.IN_PROGRESS]: 'In Progress',
  [TimelineStatus.UNDER_REVIEW]: 'Under Review',
  [TimelineStatus.RESOLVED]: 'Resolved',
  [TimelineStatus.ASSIGNED]: 'Assigned'
};
