import { DLC_TYPE } from './common';
import { Customer } from './customer';

export interface Site {
  id?: string;
  siteIdentifier: string;
  hostName: string;
  nickName: string;
  address1: string;
  address2: string;
  organizationId: string;
  organizationName?: string;
  contactNumber?: string | null;
  email?: string | null;
  dbVersion?: string;
  swVersion?: string;
  currentState?: string;
  type?: string;
  location?: string;
  country?: string;
  state?: string;
  city?: string;
  clubNumber?: string | null;
  publicIp?: string;
  vpnIp?: string;
  externalIp?: string;
  macAddress?: string;
  portNumber: string | null;
  totalUnits?: string;
  offline?: string;
  onCool?: string;
  onHeat?: string;
  errors?: string;
  warnings?: string;
  currentload?: string;
  installType?: string;
  installDate?: Date | null;
  tstatType?: string;
  isDlc2?: boolean | string;
  remarks?: string;
  avatar?: string;
  demandManagement?: string;
  dats?: string;
  zipCode?: string;
  outsideHumidity?: string;
  outsideTemperature?: string;
  upTime?: string;
  greater2?: string;
  greater5?: string;
  redirectUrl?: string;
  publicIpStatus?: boolean;
  netbirdDns?: string;
  systemInfo?: SystemInfo;
  siteStatus?: number;
  organization?: Customer;
  localTimezone?: string;
  versionInformationData?: versionInformationData;
  applicationId?: string | null;
  timeStamp?: Date | null;
  serverTimezone?: string;
  dlcType?: DLC_TYPE | null;
  enableDemandManagement?: boolean;
  dlc3GlobalSettings?: GlobalSettings & { global_setting?: GlobalSettings };
  dlc3GlobalSiteSettings?: GlobalSettings;
  codeISO?: string;
  createdAt?: string;
  tstatOfflineUnitCount?: number;
  g5OfflineUnitCount?: number;
}

interface GlobalSettings {
  demand_management_status?: boolean;
  demand_management_settings?: {
    outside_temp: number | null | undefined;
    percent: number | null | undefined;
    temp_value: number | null | undefined;
  }[];
}

export interface DemandManagementParams {
  outsideTemp1?: number | null;
  targetPercentage1?: number | null;
  outsideTemp2?: number | null;
  targetPercentage2?: number | null;
  outsideTemp3?: number | null;
  targetPercentage3?: number | null;
  outsideTemp4?: number | null;
  targetPercentage4?: number | null;
  outsideTemp5?: number | null;
  targetPercentage5?: number | null;
  outsideTemp6?: number | null;
  targetPercentage6?: number | null;
}

export interface OptionType {
  value: string;
  displayValue: string;
}

export interface SystemInfo {
  cpu: string;
  memory: Memory;
  diskLayout: DiskLayout[];
  fsSize: fsSize[];
  diskSize: string;
  totalRAM: string;
  os: string;
  osVersion: string;
}

export interface Cpu {
  manufacturer: string;
  brand: string;
  vendor: string;
  family: string;
  model: string;
  speed: number;
  speedMin: number;
  speedMax: number;
  cores: number;
  physicalCores: number;
}
export interface Memory {
  total: number;
  free: number;
  used: number;
  active: number;
  available: number;
  cached: number;
  swaptotal: number;
  swapused: number;
  swapfree: number;
}

export interface DiskLayout {
  device: string;
  type: string;
  name: string;
  size: number;
}
export interface fsSize {
  fs: string;
  type: string;
  size: number;
  used: number;
  available: number;
  use: number;
  mount: string;
}

interface versionInformationData {
  versions: Versions;
}
interface Versions {
  db: string;
  vue: string;
  node: string;
  laravel: string;
}

export interface UseSiteParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  sortBy?: string | null;
  organizationId?: string | null;
  status?: number | null;
  state?: string | null;
  dlcType?: string | null;
  isLink?: boolean;
}

export interface SiteFilterParams {
  search?: string;
  limit: number;
  organizationId?: string;
}

export type Dlc3Schedule = {
  temp: number;
  end_time: string;
  start_time: string;
  description: string;
  uuid: string;
  day: string;
  row_id: number;
  created_at: string;
};

export interface Dlc3GlobalSettings {
  eui: string;
  mode: string;
  status: string;
  supply: number;
  site_id: string;
  unit_id: number;
  humidity: number;
  set_temp: number;
  is_latest: boolean;
  last_mode?: string;
  unit_type: string;
  updated_at: string;
  dlc_managed: boolean;
  aux_settings?: {
    aux_status: boolean;
    aux_delta: number;
  };
  last_fan_on?: string | null;
  wires_relay: {
    e: number;
    g: number;
    ob: number;
    w1: number;
    y1: number;
    y2_gl: number;
    w2_aux: number;
  };
  cool_setting: {
    occ_low: number;
    occ_high: number;
    occ_ideal: number;
    un_occ_high: number;
    precool_time: number;
    un_occ_ideal: number;
    precool_peak_time: number;
    precool_peak_start: boolean;
    optimal_precool_start: boolean;
  };
  current_temp: number;
  fan_settings: {
    fan_mode: boolean;
    refresh_period: number;
    fan_operation_mode: string;
    recirculation_minutes_on: number;
  };
  last_cool_on?: string | null;
  last_heat_on?: string | null;
  warm_setting: {
    occ_ideal: number;
    preheat_time: number;
    un_occ_ideal: number;
    optimal_preheat_start: boolean;
  };
  debugger_mode: boolean;
  dlc_unit_type: string;
  relay_enabled: boolean;
  supply_sensor: {
    enabled: boolean;
    cut_in_cool: number;
    cut_in_heat: number;
    current_temp: number;
    cut_off_cool: number;
    cut_off_heat: number;
    cool_alarm_delta: number;
    heat_alarm_delta: number;
    cool_current_time: number;
    heat_current_time: number;
  };
  demand_managed: boolean;
  service_parser: {
    optimal_start_service: boolean;
    demand_manager_service: boolean;
    power_evaluation_service: boolean;
    occupancy_scheduler_service: boolean;
    temperature_control_service: boolean;
  };
  previous_status: string;
  unit_setup_type: string;
  occupancy_setting: {
    monday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    tuesday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    wednesday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    thursday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    friday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    saturday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
    sunday: {
      end_time: string;
      schedule: Dlc3Schedule[];
      start_time: string;
    };
  };
  override_settings: {
    override_end: string;
    override_start: string;
    override_status: boolean;
    override_temp_value: number;
  };
  power_information: {
    quantity: number;
    total_power: number;
    power_calculation: number;
    motorized_economizer: boolean;
    cooling_power_information: {
      phase: string;
      volts: number;
      comp1_kw: number;
      comp2_kw: number;
      comp3_kw: number;
      comp1_amp: number;
      comp2_amp: number;
      comp3_amp: number;
      difference: number;
      compute_power: boolean;
      decompression_time: number;
      cooling_multi_stage_capable: boolean;
    };
    heating_power_information: {
      type: string;
      stage1_kw: number;
      stage2_kw: number;
      stage1_btu: number;
      stage2_btu: number;
      use_remote_sensor: boolean;
      remote_calibration_factor: number;
      heating_multi_stage_capable: boolean;
      internal_calibration_factor: number;
    };
  };
  last_temp_alert_on?: string | null;
  temp_switch_params: {
    mode: string;
    fan_delay: number;
    hysterisis: number;
    switch_delta: number;
    heat_hi_limit: number;
    cool_low_limit: number;
    min_switch_time: number;
    decompression_time: number;
    short_cycling_protection_time: number;
  };
  defect_current_temp: number;
  debugger_relay_status: string;
  alert_setting: {
    temperature_alert: {
      cold_limit: number;
      warm_limit: number;
      temp_alert_delay: number;
      status: boolean;
    };
  };
}

export enum SiteStatus {
  ONLINE = 1,
  OFFLINE = 0,
  INACTIVE = 4
}
