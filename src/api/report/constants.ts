import { ServicePathPrefix } from 'types/config';

const API = {
  GET_HOLIDAY_REPORT: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/holiday-report/hostname/${hostName}`,
    method: 'GET'
  },
  GET_USERS: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs/user-list/${hostName}`,
    method: 'GET'
  },
  GET_UNITS: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs/user-list/${hostName}/units`,
    method: 'GET'
  },
  GET_USER_ACTIVITY_REPORT: {
    path: (hostName: string, startDate: string, endDate: string, username: string, unitId: string) =>
      `${ServicePathPrefix.ADMIN_SERVICE}/activity-logs?hostName=${hostName}&startDate=${startDate}&endDate=${endDate}&username=${username}&unitNumber=${unitId}`,
    method: 'GET'
  },
  GET_UNIT_ACTIVITY_REPORT: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/unit-activity-report/hostname/${hostName}`,
    method: 'GET'
  },
  GET_UNIT_IDS_FOR_UNIT_ACTIVITY_REPORT: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/unit-activity-report/hostname/${hostName}/unit-ids`,
    method: 'GET'
  },
  DOWNLOAD_USER_ACTIVITY_REPORT: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/activity-report/hostname/${hostName}/download`,
    method: 'GET'
  },
  DOWNLOAD_UNIT_ACTIVITY_REPORT: {
    path: (hostName: string) => `${ServicePathPrefix.ADMIN_SERVICE}/unit-activity-report/hostname/${hostName}/download`,
    method: 'GET'
  },
  DOWNLOAD_SITE_VISIT_LOG_REPORT: {
    path: `${ServicePathPrefix.AUTH_SERVICE}/site-visit-log-report/download`,
    method: 'GET'
  },
  DOWNLOAD_SITE_SUMMARY_EXPORT: {
    path: `${ServicePathPrefix.ADMIN_SERVICE}/site-summary-export/download`,
    method: 'GET'
  }
};

export default API;
