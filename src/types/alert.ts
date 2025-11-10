export interface Alert {
  _id: string;
  severity: string;
  severityCounts?: any;
  tenant: any;
  description: string;
  alertData: any;
  organizationName?: string;
  organizationId?: string;
  alertType: string;
  alertTypeName: string;
  isRead: boolean;
  hostName: string;
  createdAt: Date;
  unitId: number;
  remark: string;
  username: string;
  userId: string;
  ackedTime: Date;
  incidentId?: string | null;
  site: {
    nickName: string;
  };
}

export interface AlertData {
  id: string;
  severity: string;
  alertType: string;
  description: string;
  hostName: string;
  unitId: string | number | null;
  organizationId: string | undefined;
  alertTypeName?: string;
  requiresUnitNumber?: boolean;
  tenant?: {
    site_id?: string;
    zone_id?: string;
    host_name?: string;
    site_name?: string;
    zone_name?: string;
    organization_id?: string;
    organization_name?: string;
  };
}

export interface AlertParams {
  perPage: number;
  pageNumber: number;
  sortBy?: string | null;
  name?: string | null;
  type?: string | null;
  organizationId?: string | null;
  severity?: string | null;
  isRead?: number | null;
}

export interface AlertType {
  _id: string;
  name: string;
}

export enum AlertTypes {
  Greater5Alert = 'alert_greater5',
  DlcOfflineAlert = 'alert_dlc_offline',
  TstatOfflineAlert = 'alert_tstat_offline',
  AlertSlaveTstatModbusComIssue = 'alert_slave_tstat_modbus_com_issue',
  AlertMasterTstatModbusComIssue = 'alert_master_tstat_modbus_com_issue',
  AlertOther = 'other'
}

export const AlertList = ['Greater 5', 'DLC-Offline', 'Tstat-Offline', 'Master Tstat', 'Slave Tstat'];

export interface SetAlert {
  unitId: number | undefined;
  hostName: string;
  alertType: string;
  remark: string;
  username: string;
  userId: string;
}

export const SnoozeAlertPeriod = ['1 Day', '3 Days', '5 Days', '1 Week'];

export interface AlertConfig {
  id?: string;
  alert_type: string;
  isSnoozed: boolean;
  zone_name?: string;
  zone_id?: string;
  end_at: Date;
  start_at: Date;
  host_name: string;
  alert_configs?: Record<string, Configs>;
  unitId: number | string;
  _id?: string;
  created_at?: string;
  updated_at?: string;
}

class Configs {
  count: any;
  frequency: any;
  snooze_setting: any;
  actions: any;
}
