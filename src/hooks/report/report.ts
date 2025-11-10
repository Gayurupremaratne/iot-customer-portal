import { useMutation, UseMutationResult, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import {
  DownloadSiteSummmaryExport,
  DownloadSiteVisitLogReport,
  DownloadUnitActivity,
  DownloadUserActivity,
  GetHolidayReportData,
  GetUnitActivityReportData,
  GetUnits,
  GetUnitsForUnitActivity,
  GetUserActivityReportData,
  GetUsers
} from 'api/report/report';
import { ExtendedAxiosError, PaginatedResponse, UseParams } from 'types/common';
import { Holiday } from 'types/holiday';
import { QueryKeys } from 'types/query-keys';
import { UnitActivity } from 'types/unit-activity';
import { UserActivity } from 'types/user-activity';
import { saveAs } from 'file-saver';
import { enqueueSnackbar } from 'notistack';

export const useGetHolidayReportData = (payload: UseParams, hostName: string): UseQueryResult<PaginatedResponse<Holiday>> => {
  return useQuery({
    queryKey: [QueryKeys.HOLIDAY_REPORT],
    queryFn: async () => {
      const response = await GetHolidayReportData(payload, hostName);
      return response;
    }
  });
};

export const useGetUsers = (hostName: string): UseQueryResult<string[]> => {
  return useQuery({
    queryKey: [QueryKeys.USER_LIST],
    queryFn: async () => {
      const response = await GetUsers(hostName);
      return response.data.data;
    }
  });
};

export const useGetUnits = (hostName: string): UseQueryResult<string[]> => {
  return useQuery({
    queryKey: [QueryKeys.UNIT_LIST],
    queryFn: async () => {
      const response = await GetUnits(hostName);
      return response.data.data;
    }
  });
};

export const useGetUserActivityReportData = (payload: any, hostName: string): UseQueryResult<PaginatedResponse<UserActivity>> => {
  return useQuery({
    queryKey: [QueryKeys.USER_ACTIVITY_REPORT],
    queryFn: async () => {
      const response = await GetUserActivityReportData(payload, hostName);
      return response;
    }
  });
};

export const useGetUnitActivityReportData = (payload: any, hostName: string): UseQueryResult<UnitActivity[]> => {
  return useQuery({
    enabled: !!payload?.unitId,
    queryKey: [QueryKeys.UNIT_ACTIVITY_REPORT],
    queryFn: async () => {
      const response = await GetUnitActivityReportData(payload, hostName);
      return response;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });
};

export const useGetUnitsForUnitActivity = (hostName: string): UseQueryResult<string[]> => {
  return useQuery({
    queryKey: [QueryKeys.UNIT_LIST_FOR_UNIT_ACTIVITY_REPORT],
    queryFn: async () => {
      const response = await GetUnitsForUnitActivity(hostName);
      return response.data;
    }
  });
};

export const useDownloadUserActivity = (): UseMutationResult<void, ExtendedAxiosError, { payload: any; hostName: string }> => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ payload, hostName }) => {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const updatedPayload = timezone ? { ...payload, timezone } : payload;
      const response = await DownloadUserActivity(updatedPayload, hostName);
      const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `user_activity_report_${hostName}.xlsx`);
    },
    onSuccess: () => {
      enqueueSnackbar('User Activity Report Downloaded', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.USER_ACTIVITY_REPORT] });
    },
    onError: () => {
      enqueueSnackbar('Failed to download user activity report', { variant: 'error' });
    }
  });
};

export const useDownloadUnitActivity = (): UseMutationResult<void, ExtendedAxiosError, { payload: any; hostName: string }> => {
  const client = useQueryClient();

  return useMutation({
    mutationFn: async ({ payload, hostName }) => {
      const response = await DownloadUnitActivity(payload, hostName);
      const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, `unit_activity_report_${hostName}.xlsx`);
    },
    onSuccess: () => {
      enqueueSnackbar('Unit Activity Report Downloaded', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.USER_ACTIVITY_REPORT] });
    },
    onError: () => {
      enqueueSnackbar('Failed to download unit activity report', { variant: 'error' });
    }
  });
};

export const useDownloadSiteVisitLogsReport = (): UseMutationResult<void, ExtendedAxiosError, { payload: any }> => {
  return useMutation({
    mutationFn: async ({ payload }) => {
      const response = await DownloadSiteVisitLogReport(payload);
      const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'site_visit_log_report.xlsx');
    },
    onSuccess: () => {
      enqueueSnackbar('Site visits log report downloaded', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to download site visits log report', { variant: 'error' });
    }
  });
};

export const useDownloadSiteSummaryExport = (): UseMutationResult<void, ExtendedAxiosError, { payload: UseParams }> => {
  return useMutation({
    mutationFn: async ({ payload }) => {
      const response = await DownloadSiteSummmaryExport(payload);
      const blob = new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, 'Site-Summary.xlsx');
    },
    onSuccess: () => {
      enqueueSnackbar('Site-Summary CSV downloaded', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to download Site-Summary CSV', { variant: 'error' });
    }
  });
};
