export interface PriorityOption {
  value: string;
  label: string;
  color: 'success' | 'warning' | 'error' | 'default';
  description: string;
}

export const PRIORITIES: PriorityOption[] = [
  {
    value: 'P1',
    label: 'P1 - High',
    color: 'error',
    description: 'High Priority'
  },
  {
    value: 'P2',
    label: 'P2 - Medium',
    color: 'warning',
    description: 'Medium Priority'
  },
  {
    value: 'P3',
    label: 'P3 - Low',
    color: 'success',
    description: 'Low Priority'
  }
];
