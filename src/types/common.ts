import { AxiosError, AxiosResponse as Response } from 'axios';

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    lastPage: number;
    currentPage: number;
    perPage: number;
    prev: number | null;
    next: number | null;
  };
}

export interface ApiResponse<T> {
  results: {
    data: T;
  }[];
  pageTotal: number;
  total: number;
  perPage: number | null;
  currentPage: number | null;
}

export interface JsonResponse<T> {
  message?: string;
  data: T;
  statusCode?: number;
}

export interface AxiosResponse<T> extends Response<JsonResponse<T>> {}

export interface SortParams {
  field: string;
}

export interface UseParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  sortBy?: string | null;
  filterBy?: number;
}

export enum FormActions {
  ADD = 'Add',
  EDIT = 'Edit'
}

export enum Status {
  CREATED = 'CREATED'
}

export interface DropDownProps {
  value: number | string;
  label: string;
  searchKey?: any;
}
export interface AutoSuggestProps {
  id: string;
  label: string;
}

export enum DEVICE_TYPE {
  CONTROLLER = 'CONTROLLER',
  SENSOR = 'SENSOR',
  GATEWAY = 'GATEWAY',
  TSTAT = 'TSTAT'
}

export enum COM_PROTOCOL {
  LORAWAN
}
export interface ResponseType {
  success: boolean;
  data: {
    statusCode: number;
    timestamp: string;
    path: string;
    message: {
      message: string;
      statusCode: number;
    };
    requestId: string;
  };
}

export interface CustomAxiosResponse extends Response {
  data: ResponseType;
}

export interface ExtendedAxiosError extends AxiosError {
  response?: CustomAxiosResponse;
}

export enum STALE_TIME {
  'tenseconds' = 10000,
  'oneMinute' = 60000,
  'threeminutes' = 180000,
  'fiveMinutes' = 300000
}

export interface OptionType {
  label: string;
  value: number | string;
  identifier: string;
}

export const CountryISOCOdes = ['PR', 'US', 'CA'];

export enum Countries {
  'PR' = 'Puerto Rico',
  'CA' = 'Canada',
  'US' = 'United States'
}

export const timeZone = 'America/New_York';

export const alertRemarkCharacterLength = 135;

export enum DLC_TYPE {
  DLC1 = 'DLC1',
  DLC2 = 'DLC2',
  DLC3 = 'DLC3'
}

export const selectOptions = [
  { value: 'yes', label: 'Yes', searchKey: 1 },
  { value: 'no', label: 'No', searchKey: 2 }
];

export const unitSettingDisplayValues = {
  UnitConfig: 'Unit Config Form',
  Override: 'Override Form',
  TemperatureSettings: 'Temperature Settings Form',
  SupplySensorSettings: 'Supply Sensor Settings Form',
  TemperatureVariables: 'Temperature Variables Form',
  FanSettings: 'Fan Settings Form',
  PowerSettings: 'Power Settings Form',
  DebuggerOptions: 'Debugger Options',
  AuxSettings: 'Aux Settings',
  CoolingPowerInformation: 'Cooling Power Information ',
  HeatingPowerInformation: 'Heating Power Information',
  true: 'Yes',
  false: 'No',
  on: 'On',
  auto: 'Auto',

  occupied_hours: 'Occupied Hours',
  recirculation: 'Recirculation',
  package: 'Package',
  heat_pump_b: 'Heat Pump B',
  heat_pump_o: 'Heat Pump O',
  remote: 'Remote',
  centralized: 'Centralized',
  off: 'OFF',
  fan_only: 'Fan Only',
  'auto/cool': 'Auto/cool',
  'auto/heat': 'Auto/heat',
  heat: 'Heat',
  cool: 'Cool',
  electric: 'electric',
  gas: 'gas',
  AlertSettings: 'Alert Settings Form',
  TemperatureAlertSettings: 'Temperature Alert Settings'
};

export const dlc3UnitSettingFieldsToCompare = [
  {
    UnitConfig: {
      dlc_unit_type: 'DLC Unit Type',
      unit_setup_type: 'Unit Setup Type',
      mode: 'Mode'
    },
    DebuggerOptions: {
      debugger_mode: 'Debugger Mode',
      debugger_relay_status: 'Debugger Relay Status'
    },
    Override: {
      Override: {
        override_end: 'Override End',
        override_start: 'Override Start',
        override_status: 'Override Status',
        override_temp_value: 'Override Temperature'
      }
    },
    AuxSettings: {
      AuxSettings: {
        aux_status: 'Aux Status',
        aux_delta: 'Aux Delta'
      }
    },
    TemperatureSettings: {
      Cool: {
        occ_low: 'Occupied Low',
        occ_high: 'Occupied High',
        occ_ideal: 'Occupied Ideal',
        un_occ_high: 'Unoccupied High',
        precool_time: 'Precool Time',
        un_occ_ideal: 'Unoccupied Ideal',
        precool_peak_time: 'Precool Peak Time',
        precool_peak_start: 'Precool Peak Start',
        optimal_precool_start: 'Optimal Precool Start'
      },
      Warm: {
        occ_ideal: 'Occupied Ideal',
        preheat_time: 'Preheat Time',
        un_occ_ideal: 'Unoccupied Ideal',
        optimal_preheat_start: 'Optimal Preheat Start'
      }
    },
    SupplySensorSettings: {
      SupplySensorSettings: {
        enabled: 'Enabled',
        cut_in_cool: 'Cut In Cool',
        cut_in_heat: 'Cut In Heat',

        cut_off_cool: 'Cut Off Cool',
        cut_off_heat: 'Cut Off Heat'
      }
    },
    TemperatureVariables: {
      TemperatureVariables: {
        fan_delay: 'Fan Delay',
        hysterisis: 'Hysterisis',
        switch_delta: 'Switch Delta',
        heat_hi_limit: 'High Heat Limit',
        cool_low_limit: 'Cool Low Limit',
        min_switch_time: 'Minimum Switch Time',
        temp_alert_delay: 'Temperature Alert Delay',
        short_cycling_protection_time: 'Short Cycling Protection Time'
      }
    },
    FanSettings: {
      FanSettings: {
        fan_mode: 'Fan Mode',
        refresh_period: 'Refresh Period',
        fan_operation_mode: 'Fan Operation Mode',
        recirculation_minutes_on: 'Recirculation Minutes On'
      }
    },
    PowerSettings: {
      CoolingPowerInformation: {
        phase: 'Phase',
        volts: 'Volts',
        comp1_kw: 'Compressor 1 KW',
        comp2_kw: 'Compressor 2 KW',
        comp3_kw: 'Evap Fan KW',
        comp1_amp: 'Compressor 1 AMP',
        comp2_amp: 'Compressor 2 AMP',
        comp3_amp: 'Evap Fan AMP',
        compute_power: 'Compute Power',
        decompression_time: 'Decompression Time',
        cooling_multi_stage_capable: 'Cooling Multi Stage Capable'
      },
      HeatingPowerInformation: {
        type: 'Heat Type',
        stage1_kw: 'Stage 1 KW',
        stage2_kw: 'Stage 2 KW',
        stage1_btu: 'Stage 1 BTU',
        stage2_btu: 'Stage 2 BTU',

        heating_multi_stage_capable: 'Heating Multi Stage Capable'
      }
    },
    AlertSettings: {
      TemperatureAlertSettings: {
        cold_limit: 'Cold Limit',
        warm_limit: 'Warm Limit',
        temp_alert_delay: 'Temperature Alert Delay',
        status: 'Status'
      }
    }
  }
];

export enum RecurrenceType {
  DAILY,
  WEEKLY,
  MONTHLY,
  YEARLY
}

export enum DayOfWeek {
  SUNDAY,
  MONDAY,
  TUESDAY,
  WEDNESDAY,
  THURSDAY,
  FRIDAY,
  SATURDAY
}

export enum Month {
  JANUARY,
  FEBRUARY,
  MARCH,
  APRIL,
  MAY,
  JUNE,
  JULY,
  AUGUST,
  SEPTEMBER,
  OCTOBER,
  NOVEMBER,
  DECEMBER
}

export enum DownlinkStatus {
  SUPERSEDED = 'superseded',
  APPLIED = 'applied',
  PENDING = 'pending',
  SENT = 'sent',
  ACKNOWLEDGED = 'acknowledged'
}

export enum DownlinkStage {
  PENDING = 0,
  SENT = 1,
  ACKNOWLEDGED = 2
}
