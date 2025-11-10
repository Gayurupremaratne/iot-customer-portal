export enum BasicCommands {
  'queryCurrentStatus',
  'reportingInterval',
  'reboot'
}

export enum TstatCommands {
  'queryCurrentStatus',
  'reportingInterval',
  'reboot'
}

export enum TemperatureModes {
  'Heat' = 'heat',
  'Emergency Heat' = 'em_heat',
  'Cool' = 'cool',
  'Auto' = 'auto'
}

export enum FanModes {
  'Auto' = 'auto',
  'On' = 'on',
  'Circulate' = 'circulate'
}

export interface DownLinkParams {
  devicEUi: string;
  applicationId: string;
  mode: string;
}

export interface DeviceSettings {
  centralizedEnabled: boolean;
  tstatMode: boolean;
  data: DeviceControlSettings;
  ductData: DuctData;
  relayAssistLastSend: Date;
  remoteSensorData: RemoteSensorData;
  configData: ConfigData;
}

export interface ConfigData {
  temperature_target: number;
  temperature: number;
  temperature_ctl_mode: string;
  temperature_ctl_status: string;
  time: string;
  fan_mode: string;
  fan_status: string;
  message: string[];
  is_override: boolean;
  demand_managed: boolean;
  demand_managed_relay_type: string;
  is_cut_event: boolean;
  cut_event_type: string;
  cut_event_temp: number;
}

export interface RemoteSensorData {
  temperature: number;
  humidity: number;
  updatedAt: string;
}

export interface DeviceControlSettings {
  system_status: string;
  plan_event: string;
  temperature: number;
  temperature_ctl_mode: string;
  time: Date;
  temperature_ctl_status: string;
  fan_status: string;
  temperature_target: number;
  fan_mode: string;
  tstatMode: string;
  humidity: number;
}

export interface DuctData {
  temperature: number;
  updatedAt: string;
}
