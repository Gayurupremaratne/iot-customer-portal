import { Customer } from './customer';
import { Site } from './site';

export interface HolidayTemplate {
  id?: string;
  name: string;
  organizationId: string;
  createdAt?: Date;
  updatedAt?: Date;
  DLC3HolidayTemplateSiteAssociation?: Site[];
  DLC3Holiday?: Holiday[];
  assignedSites?: string[];
  organization?: Customer;
}

export interface Holiday {
  id?: string;
  description: string;
  holidayTemplateId: string;
  createdAt?: string;
  updatedAt?: string;
  dLC3HolidayRecurrencePatternId?: string;
  recurrencePattern: Reoccurence;
}

export interface Reoccurence {
  id?: string;
  description: string;
  holidayTemplateId: string;
  type: string;
  interval: number | null;
  dayOfMonth: number | null;
  weekOfMonth: number | null;
  dayOfWeek: string[] | null;
  month: string | null;
  startDate: string;
  endDate?: string | null;
  occurrences?: number | null;
}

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
