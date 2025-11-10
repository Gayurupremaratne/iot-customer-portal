import { Dlc3GlobalSettings, Site } from './site';
import { Zone } from './zone';

export interface Device {
  tags: any[];
  id?: string;
  deviceId?: string;
  name?: string;
  zoneId: string;
  deviceTypeId: string;
  deviceEUI: string;
  unitNumber?: number;
  comProtocolId: string;
  gatewayId?: string;
  site?: Site;
  attributeIds: string[];
  zones?: Zone[];
  attributes?: Attributes[];
  deviceTypes?: DeviceType[];
  comProtocols?: comProtocols[];
  applicationId?: string;
  deviceTypeName?: string;
  deviceName?: string;
  siteId?: string;
  deviceProfileId?: string;
  hostName?: string;
  orgName?: string;
  siteApplicationId?: string;
  batteryLevel?: number;
  externalPowerSource?: boolean;
  description?: string;
  location?: {
    accuracy?: number;
    altitude?: number;
    latitude?: number;
    longitude?: number;
    source?: string;
  };
  metadata1?: string;
  metadata2?: string;
  metadata3?: string;
  tag1?: string;
  tag2?: string;
  tag3?: string;
  statsInterval?: number;
  deviceTags?: any[];
  dlc3DeviceSettings?: Dlc3GlobalSettings;
  monitoringEnvironment?: string;
}

export interface BatteryDevice {
  _id?: string;
  devEUI?: string;
  centralizedEnabled?: boolean;
  data?: {
    temperature?: number;
    humidity?: number;
    time?: string;
    battery?: number;
  };
  deviceName?: string;
  siteName?: string;
  type?: string;
  updatedAt?: string;
  timeZone?: string;
  deviceType?: string;
  applicationId?: string;
  orgName?: string;
  unitNumber?: number;
  externalPowerSource?: string;
  deviceProfileName?: string;
  lastUpdated?: Date;
  deviceTags?: any[];
  batteryLevel: number;
  batteryPrediction: number;
}

export interface QueryParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  zoneId?: string | null;
  deviceName?: string | null;
  sortBy?: string | null;
  deviceTypeName?: string | null;
  attributeName?: string | null;
  hostName?: string;
  queryKey?: any[];
}

export interface BatteryDeviceQueryParams {
  perPage: number;
  pageNumber: number;
  sortBy?: string | null;
  siteId?: string;
  type?: string;
  level?: string;
}

export interface BatteryDeviceAnalyticsQueryParams {
  siteId?: string;
}

export interface BatteryDeviceAnalytics {
  totalDevices: number;
  totalOnline: number;
  lowBattery: number;
  criticalBattery: number;
}

export enum DeviceTypes {
  TSTAT = 'TSTAT',
  DUCT = 'DUCT',
  SUPPLY = 'SUPPLY',
  REMOTE = 'REMOTE',
  SENSOR = 'SENSOR'
}

export interface DeviceType {
  id?: string;
  name?: string;
  deviceTypeId?: string;
}

export interface DeviceProfile {
  id: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  region: string;
  macVersion: string;
  regParamsRevision: string;
  supportsOtaa: boolean;
  supportsClassB: boolean;
  supportsClassC: boolean;
}

export interface Attributes {
  id: string;
  name: string;
  attributeId?: string;
}

export interface comProtocols {
  deviceId?: string;
  comProtocolId?: string;
}

export interface DeviceMappings {
  id?: string;
  siteApplicationId: string;
  sourceDeviceEui: string;
  targetDeviceEui: string;
  sourceDeviceType: string;
  sourceDeviceName?: string;
}

export enum DeviceTag {
  DEFAULT = 'DEFAULT',
  REFRIGERATOR = 'REFRIGERATOR',
  HVAC = 'HVAC'
}
