export interface SmartSocket {
  id: string;
  name: string;
  deviceId: string;
  deviceEui: string;
  isOn: boolean;
  nextActionLabel?: string;
  nextActionTime?: string;
  energyToday?: string;
  lastUpdated?: Date;
  timezone: string;
  status: string;
  schedule?: SmartSocketSchedule;
}

export interface SmartSocketEnergy {
  today: number;
  thisWeek: number;
  thisMonth: number;
}

export interface SmartSocketSchedule {
  id: string;
  socketId: string;
  enabled: boolean;
  turnOnTime: string;
  turnOffTime: string;
  dailyResetTime?: string;
  timezone?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SmartSocketEnergyStats {
  today: string;
  thisWeek: string;
  thisMonth: string;
  changePercentage?: string;
  lastUpdated: Date;
}

export interface SmartSocketAction {
  id: string;
  socketId: string;
  action: SmartSocketActionType;
  timestamp: Date;
  status: SmartSocketActionStatus;
  metadata?: Record<string, any>;
}

export interface SmartSocketLog {
  id: string;
  socketId: string;
  action: string;
  timestamp: Date;
  details?: string;
  userId?: string;
}

export interface SmartSocketSettings {
  autoRefresh: boolean;
  refreshInterval: number;
  notifications: boolean;
  energyAlerts: boolean;
  energyThreshold?: number;
}

export enum SmartSocketActionType {
  TOGGLE = 'toggle',
  SCHEDULE = 'schedule',
  RESET = 'reset',
  DELAY = 'delay',
  REFRESH = 'refresh'
}

export enum SmartSocketActionStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export interface SmartSocketFormData {
  enableSchedule: boolean;
  turnOnTime: string;
  turnOffTime: string;
  dailyResetTime?: string;
}

export interface SmartSocketCardProps {
  id?: string;
  deviceName?: string;
  deviceEui: string;
  type?: string;
  isOn?: boolean;
  timezone: string;
  nextActionLabel?: string;
  nextActionTime?: string;
  energyToday?: string;
  lastUpdated?: Date;
}

export interface SmartSocketStatsBarProps {
  changeText?: string;
  today?: string;
  week?: string;
  month?: string;
  todayLabel?: string;
  weekLabel?: string;
  monthLabel?: string;
}

export interface SmartSocketAPIResponse {
  success: boolean;
  data?: SmartSocket | SmartSocket[];
  message?: string;
  error?: string;
}

export interface SmartSocketScheduleAPIResponse {
  success: boolean;
  data?: SmartSocketSchedule;
  message?: string;
  error?: string;
}

export interface SmartSocketEnergyAPIResponse {
  success: boolean;
  data?: SmartSocketEnergyStats;
  message?: string;
  error?: string;
}

export interface SmartSocketParams {
  hostName: string;
  typeId?: string;
  tag: string;
}

export interface SmartSocketEnergyParams {
  hostname: string;
}

export interface SmartSocketDownlinkParams {
  devEUI: string;
  applicationId: string;
  command: string;
  delay?: number;
}

export interface MultipleSmartSocketDownlinksParams {
  applicationId: string;
  command: string;
}

export interface SmartSocketType {
  id: string;
  name: string;
}
