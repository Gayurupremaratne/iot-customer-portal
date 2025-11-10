import { UseParams } from './common';

export interface EventRecurrence {
  id?: string;
  description: string;
  type: string;
  interval: number | null;
  dayOfMonth: number | null;
  weekOfMonth: number | null;
  dayOfWeek: string[] | null;
  month: string | null;
  startDate: string | null;
  endDate: string | null;
  occurrences?: number | null;
  startTime: string;
  endTime: string;
  hostname: string;
  unitId: number | undefined;
  setTemp: number | null;
  dLC3EventsRecurrencePatternId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventParams extends UseParams {
  hostname: string;
}

export interface QueryParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  sortBy?: string | null;
  hostname?: string;
  queryKey?: any[];
}

export interface Event {
  id?: string;
  description: string;
  unitNo: number;
  setTemp: number;
  createdBy?: string;
  updatedBy?: string;
  createdAt?: string;
  updatedAt?: string;
  hostName: string;
  dLC3EventsRecurrencePatternId: string;
  DLC3EventsRecurrencePattern: {
    id: string;
    type: string;
    startAt: string;
    endAt: string;
    interval: number;
    dayOfMonth: number | null;
    weekOfMonth: number | null;
    dayOfWeek: string[] | null;
    month: string | null;
    startDate: string;
    endDate: string | null;
    occurrences: null;
  };
}
