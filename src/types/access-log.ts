import { UseParams } from './common';

export interface AccessLog {
  id: string;
  userId: string;
  userName: string;
  firstLogin: Date;
  lastLogin: Date;
  lastLogout: Date;
  siteVisits: string;
  totalMinutes: number;
}

export interface AccessLogParams extends UseParams {
  startDate: string;
  endDate: string;
  hostname?: string;
}

export interface SiteLogParams {
  startDate: string;
  endDate: string;
  userId: string;
}

export interface SiteAccessLogs {
  id: string;
  userId: string;
  userName: string;
  timeStamp: Date | null;
  browser: string;
  ipAddress: string;
  hostName: string;
}
