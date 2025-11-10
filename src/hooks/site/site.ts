import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { CreateSite, DeleteSite, EditSite, GetReadings, GetSiteByHostName, GetSiteForFilter, GetSiteSummary } from 'api/site/site';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse, UseParams } from 'types/common';
import { QueryKeys } from 'types/query-keys';
import { Site, SiteFilterParams } from 'types/site';

export const useGetSiteSummary = (payload: UseParams): UseQueryResult<PaginatedResponse<Site>> => {
  return useQuery({
    queryKey: [QueryKeys.Site, payload],
    queryFn: async () => {
      const response = await GetSiteSummary(payload);
      return response;
    }
  });
};

export const useGetSiteByHostName = (hostName: string, wantedToRefetch = false): UseQueryResult<Site> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_BY_ID],
    queryFn: async () => {
      const response = await GetSiteByHostName(hostName);
      return response;
    },
    staleTime: wantedToRefetch ? 10000 : undefined,
    refetchInterval: wantedToRefetch ? 10000 : undefined,
    refetchOnMount: 'always',
    enabled: !!hostName
  });
};

export const useGetReadings = () => {
  const client = useQueryClient();
  const invalidateQuery = () => {
    client.invalidateQueries({ queryKey: [QueryKeys.Site] });
  };
  return useMutation({
    mutationFn: async () => {
      return GetReadings();
    },
    onSuccess() {
      setTimeout(invalidateQuery, 5000);
    }
  });
};

export const useDeleteSite = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteSite(id);
    },
    onSuccess() {
      enqueueSnackbar('Site deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.Site] });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete site', { variant: 'error' });
    }
  });
};

export const useCreateSite = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Site) => {
      return CreateSite(payload);
    },
    onSuccess() {
      enqueueSnackbar('Site Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.Site] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === 422) {
          enqueueSnackbar(message?.message ? message?.message : 'Failed to create site', { variant: 'error' });
          return;
        }
        //enqueueSnackbar(data.data.message.message, { variant: 'error' });
        enqueueSnackbar(message?.message ? message?.message : 'Failed to create site', { variant: 'error' });
        return;
      }
      enqueueSnackbar('Failed to create site', { variant: 'error' });
    }
  });
};

export const useEditSite = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Site }) => {
      return await EditSite(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Site Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.Site] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === 422) {
          enqueueSnackbar('Failed to update site', { variant: 'error' });
          return;
        }
        //enqueueSnackbar(data.data.message.message, { variant: 'error' });
        enqueueSnackbar(message?.message ? message?.message : 'Failed to update site', { variant: 'error' });
        return;
      }
      enqueueSnackbar('Failed to update site', { variant: 'error' });
    }
  });
};

export const useGetSiteForFilter = (payload: SiteFilterParams): UseQueryResult<{ id: string; nickName: string; hostName: string }[]> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_BY_ID, payload.search],
    queryFn: async () => {
      const response = await GetSiteForFilter(payload);
      return response;
    }
  });
};

export const useGetSiteByHostNameWithoutStale = (hostName: string): UseQueryResult<Site> => {
  return useQuery({
    queryKey: [QueryKeys.SITE_BY_ID],
    queryFn: async () => {
      const response = await GetSiteByHostName(hostName);
      return response;
    }
  });
};
