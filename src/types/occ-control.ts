export interface OccupiedHours {
  monday: Schedule;
  tuesday: Schedule;
  wednesday: Schedule;
  thursday: Schedule;
  friday: Schedule;
  saturday: Schedule;
  sunday: Schedule;
}

export interface Schedule {
  startAt: string;
  endAt: string;
  occTemp: number;
  unOccTemp: number;
  occMode: string;
  unOccMode: string;
}

export interface OccScheduleData {
  tstatEUI: string | null;
  hostname: string | null;
  siteId: string | null;
  timeZone: string | null;
  schedule: {
    monday: Schedule;
    tuesday: Schedule;
    wednesday: Schedule;
    thursday: Schedule;
    friday: Schedule;
    saturday: Schedule;
    sunday: Schedule;
  };
}

export type DayOfWeek = 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
