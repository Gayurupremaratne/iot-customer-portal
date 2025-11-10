import { Site } from './site';

export interface OccupiedHours {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

export interface Schedule {
  description: string | null;
  start_time: string | null;
  end_time: string | null;
  temp: string | null;
}

interface DaySchedule {
  start_time: string | null;
  end_time: string | null;
  schedule: Schedule[];
  showModal: boolean;
  isModified: boolean;
  selectedSchedule: Schedule | null;
  editIndex: number | undefined;
  editMode?: boolean;
}

export interface TemperatureData {
  occ_ideal: number | null;
  occ_high: number | null;
  occ_low: number | null;
  un_occ_ideal: number | null;
  un_occ_high: number | null;
  heat_occ_ideal: number | null;
  heat_unocc_ideal: number | null;
  heat_cool: string | null;
  fan_mode: string | null;
  ppm_on: number | null;
  ppm_off: number | null;
  fanOperation: string | null;
  recircRunLoop: string | null;
  occupiedHours: OccupiedHours;
  selectedUnits: UnitSelect[];
}

export interface ScheduleTableProps {
  data: OccupiedHours;
  onChange: (day: keyof OccupiedHours, type: keyof DaySchedule, value: string) => void;
  setFieldValue: (field: string, value: any) => void;
  siteData: any;
  setPatchObj: any;
  values: any;
  updateUnitsToPatchObj: any;
  errors: any;
  touched: any;
}

export interface ScheduleModalProps {
  day: keyof OccupiedHours;
  addSchedule: (day: keyof OccupiedHours, schedule: Schedule, editIndex?: number) => void;
  closeModal: (day: keyof OccupiedHours) => void;
  schedule?: Schedule | null;
  editIndex?: number;
  editMode?: boolean;
}

export interface UnitSelect {
  id: string;
  description: string;
  unit: number;
}

export interface TemperatureControlProps {
  rawUnitData: any;
  siteData?: Site;
}

export interface UpdateUnitSettingPayload {
  settings: any;
}

export const dlc2Template = {
  dlcType: 'dlc2',
  txId: '',
  type: 'update_unit_settings',
  data: {
    unit_number: 1,
    occ_hours: {
      monday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      tuesday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      wednesday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      thursday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      friday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      saturday: {
        start_time: '',
        end_time: '',
        schedule: []
      },
      sunday: {
        start_time: '',
        end_time: '',
        schedule: []
      }
    },
    fresh_air: {
      mode: '',
      recirculation_minutes_on: '',
      refresh_period: ''
    },
    heat_cool: {
      mode: '',
      hysterisis: '',
      switch_delta: '',
      heat_hi_limit: '',
      cool_low_limit: '',
      min_switch_time: ''
    },
    fan_mode: '',
    temperature_settings: {
      cool: {
        occ_low: 68,
        occ_ideal: 70,
        occ_high: 72,
        un_occ_ideal: 80,
        un_occ_high: 85,
        precool_occ_time: 11,
        precool_peak_time: 12,
        precool_peak: false,
        zone_priority: 10,
        optimal_precool_start: false
      },
      warm: {
        occ_ideal: 68,
        un_occ_ideal: 60,
        preheat_time: 10,
        optimal_preheat_start: false
      }
    }
  }
};

export const dlc1Template = {
  dlcType: 'dlc1',
  txId: '',
  type: 'update_unit_settings',
  data: {
    unit_number: 1,
    zones: {
      occ_ctl: 69,
      occ_cti: 73,
      occ_cth: 74,
      uocc_cti: 75,
      uocc_cth: 76,
      occ_wti: 77,
      uocc_wti: 78,
      controlMode: '',
      heat_cool_mode: ''
    },
    work_week: {
      mo_start: '',
      mo_end: '',
      tu_start: '',
      tu_end: '',
      we_start: '',
      we_end: '',
      th_start: '',
      th_end: '',
      fr_start: '',
      fr_end: '',
      sa_start: '',
      sa_end: '',
      su_start: '',
      su_end: ''
    },
    acunits: {
      recirc: '',
      recircPeriod: 60,
      recirc_minutes: 10,
      ppm_on: 800,
      ppm_off: 1000,
      fan_mode_id: 1
    }
  }
};
