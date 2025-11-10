export enum Actions {
  read = 'read',
  aggregate = 'aggregate',
  create = 'create',
  update = 'update',
  delete = 'delete',
  manage = 'manage'
}

export enum Subjects {
  ALL = 'all',
  INVITE = 'invite',
  USER = 'user',
  PORTAL = 'portal',
  ORGANIZATION = 'organization',
  ROLE = 'role',
  SITE = 'site',
  ZONE = 'zone',
  DEVICE = 'device',
  DEVICE_TYPE = 'device-type',
  COM_PROTOCOL = 'com-protocol',
  ALERT = 'alert',
  REPORT = 'report',
  REPORT_UNIT_ACTIVITY = 'report-unit-activity',
  REPORT_HOLIDAY = 'report-holiday',
  REPORT_USER_ACTIVITY = 'report-user-activity',
  SITE_ACTIVITY_REPORT = 'site-activity-report',
  SERVICE_REQUEST = 'service-request',
  INCIDENT = 'incident',
  GLOBAL_SERVICE_REQUEST = 'global-service-request',
  NOTIFICATION = 'notification',
  HOLIDAY = 'holiday',
  DLC3_HOLIDAY_TEMPLATE = 'dlc3holiday-template',
  DLC3_HOLIDAY = 'dlc3holiday',
  EVENT = 'event',
  DLC3_SETTINGS = 'dlc3-settings',
  GENERATOR = 'generator',
  SITE_ANALYTICS = 'site-analytics',
  BATTERY_MONITOR = 'battery-monitor'
}

export interface Permission {
  id: number;
  action: string;
  permissionName: string;
  permissionId?: string;
  permission?: { action: string; subject: string; permissionName: string };
  subject: string;
  inverted: boolean;
  conditions: JSON | null;
  reason: string | null;
  createdAt: Date;
  updatedAt: Date | null;
  deletedAt: Date | null;
}

export enum AdminPermissionId {
  All = '1'
}
