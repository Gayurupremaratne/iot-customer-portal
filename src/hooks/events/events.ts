import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import { CreateEvents, DeleteEvents, EditEvents, GetEvents } from 'api/event/event';
import { HttpStatusCode } from 'axios';
import { enqueueSnackbar } from 'notistack';
import { ExtendedAxiosError, PaginatedResponse } from 'types/common';
import { Event, EventParams, EventRecurrence } from 'types/events';
import { QueryKeys } from 'types/query-keys';

export const UseGetEvents = (id: string, payload: EventParams): UseQueryResult<PaginatedResponse<Event>> => {
  return useQuery({
    queryKey: [QueryKeys.EVENTS, payload],
    queryFn: async () => {
      const data = await GetEvents(payload);
      return data;
    }
  });
};

export const useEditEvent = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: EventRecurrence }) => {
      return EditEvents(id, payload);
    },
    onSuccess() {
      enqueueSnackbar('Event Updated', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.EVENTS] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 400) {
          enqueueSnackbar(message?.message ? message?.message : 'Event with the same name already exists', { variant: 'error' });
        }
      }
    }
  });
};

export const useAddEvent = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (payload: EventRecurrence) => {
      return CreateEvents(payload);
    },
    onSuccess() {
      enqueueSnackbar('Event Created', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.EVENTS] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};

        if (statusCode && message && statusCode === 400) {
          enqueueSnackbar(message?.message ? message?.message : 'Event with the same name already exists', { variant: 'error' });
        }
      }
    }
  });
};

export const useDeleteEvent = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      return DeleteEvents(id);
    },
    onSuccess() {
      enqueueSnackbar('Event deleted', { variant: 'success' });
      client.invalidateQueries({ queryKey: [QueryKeys.EVENTS] });
    },
    onError: (data: ExtendedAxiosError) => {
      if (data?.response?.data?.data) {
        const { statusCode, message } = data?.response?.data?.data ?? {};
        if (statusCode && message && statusCode === HttpStatusCode.BadRequest) {
          enqueueSnackbar(message?.message ?? 'Failed to delete event', { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to delete event', { variant: 'error' });
        }
      } else {
        enqueueSnackbar('Failed to delete event', { variant: 'error' });
      }
    }
  });
};
