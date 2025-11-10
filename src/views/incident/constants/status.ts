export type StatusType =
  | 'CREATED'
  | 'CUSTOMER_VALIDATION_IN_PROGRESS'
  | 'CUSTOMER_VALIDATION_COMPLETE'
  | 'CUSTOMER_PROTECTION_ACTION_IN_PROGRESS'
  | 'CUSTOMER_PROTECTION_ACTION_COMPLETE'
  | 'RESOLUTION_IN_PROGRESS'
  | 'RESOLUTION_COMPLETE'
  | 'REJECT'
  | 'END';

export type StatusConfig = {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
};

export const STATUS_CONFIG: Record<string, StatusConfig> = {
  CREATED: {
    label: 'Created',
    color: '#ffd700',
    bgColor: 'rgba(255, 215, 0, 0.1)',
    borderColor: '#ffd700'
  },
  CUSTOMER_VALIDATION_IN_PROGRESS: {
    label: 'Validation In Progress',
    color: '#2196f3',
    bgColor: 'rgba(33, 150, 243, 0.1)',
    borderColor: '#2196f3'
  },
  CUSTOMER_VALIDATION_COMPLETE: {
    label: 'Validation Complete',
    color: '#4caf50',
    bgColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: '#4caf50'
  },
  CUSTOMER_PROTECTION_ACTION_IN_PROGRESS: {
    label: 'Protection In Progress',
    color: '#ff9800',
    bgColor: 'rgba(255, 152, 0, 0.1)',
    borderColor: '#ff9800'
  },
  CUSTOMER_PROTECTION_ACTION_COMPLETE: {
    label: 'Protection Complete',
    color: '#4caf50',
    bgColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: '#4caf50'
  },
  RESOLUTION_IN_PROGRESS: {
    label: 'Resolution In Progress',
    color: '#2196f3',
    bgColor: 'rgba(33, 150, 243, 0.1)',
    borderColor: '#2196f3'
  },
  RESOLUTION_COMPLETE: {
    label: 'Resolution Complete',
    color: '#4caf50',
    bgColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: '#4caf50'
  },
  REJECT: {
    label: 'Rejected',
    color: '#f44336',
    bgColor: 'rgba(244, 67, 54, 0.1)',
    borderColor: '#f44336'
  },
  END: {
    label: 'Closed',
    color: '#9e9e9e',
    bgColor: 'rgba(158, 158, 158, 0.1)',
    borderColor: '#9e9e9e'
  }
};

export const getStatusConfig = (status: string): StatusConfig => {
  return STATUS_CONFIG[status] || STATUS_CONFIG.CREATED;
};

export const IncidentHistoryStatus = {
  INCIDENT_CREATE: 'Incident create',
  INCIDENT_UPDATE: 'Incident update',
  INCIDENT_DELETE: 'Incident delete',
  COMMENT_CREATE: 'Comment create',
  COMMENT_UPDATE: 'Comment update',
  COMMENT_DELETE: 'Comment delete',
  RESOURCE_CREATE: 'Resource create',
  RESOURCE_UPDATE: 'Resource update',
  RESOURCE_DELETE: 'Resource delete',
  STATUS_UPDATE: 'Status update',
  PRIORITY_UPDATE: 'Priority update'
};
