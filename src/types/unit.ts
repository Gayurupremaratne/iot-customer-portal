import { DLC_TYPE } from './common';
import { Site } from './site';

export interface Unit {
  id: string;
  siteId: string;
  hostName: string;
  groupName: string;
  setTemp: string;
  currentTemp: string;
  status: string;
  supply: string;
  mode: string;
  humidity: string;
  unit: number;
  description: string;
  managed: Boolean;
  firstTimeOverride: Boolean;
  overrideExpire: string;
  setTempType: string;
  currentPower: string;
  allowedPower: string;
  timeStamp: Date;
  createdAt: Date;
  tstatOfflineSnoozed?: boolean;
  greater5Snoozed?: boolean;
  protocolType: PROTOCOL_TYPE | null;
  alertMasterTstatModbusComIssue?: boolean;
  alertSlaveTstatModbusComIssue?: boolean;
  tstatEUI: string;
  supplyEUI: null;
  deviceId?: string;
  occManualOverride?: boolean;
  tstatMode?: boolean;
  dlcType?: string;
  tstatUpdatedTime?: string;
  remoteSensorLastUpdatedTime?: string;
  ductSensorLastUpdatedTime?: string;
  site?: Site[];
  message?: string[];
  incident?: string;
  unitSetting?: any;
}

export enum PROTOCOL_TYPE {
  LORAWAN = 'LORAWAN',
  MODBUS = 'MODBUS'
}

export interface SetOverridePayload {
  dlcType: DLC_TYPE;
  txId: string;
  type: 'update_unit_override';
  data: {
    unit_number: number;
    expire_time: string;
    set_temp: number;
  };
}
