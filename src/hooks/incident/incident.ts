import { useMutation, useQuery, useQueryClient, UseQueryResult } from '@tanstack/react-query';
import {
  createIncident,
  createIncidentComment,
  deleteIncidentComment,
  deleteResource,
  getComments,
  getIncidentById,
  getIncidentByIncidentId,
  getIncidentHistory,
  GetIncidents,
  getIncidentsForUnitActivity,
  GetIncidentsByUnit,
  getNextIncidentStatus,
  updateIncident,
  updateIncidentPriority,
  updateIncidentStatus
} from 'api/incident/incident';
import {
  ApiIncidentResponse,
  CommentPayload,
  CreateIncidentPayload,
  IncidentQueryDTO,
  IncidentQueryForUnitActivity,
  IncidentByUnitQueryDTO
} from 'types/incident';
import { QueryKeys } from 'types/query-keys';

export const useGetIncident = (params: IncidentQueryDTO): UseQueryResult<ApiIncidentResponse> => {
  return useQuery({
    queryKey: [QueryKeys.INCIDENT, params],
    queryFn: async () => {
      const response = await GetIncidents(params);
      return response;
    },
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });
};

export const useGetIncidentByUnit = (params: IncidentByUnitQueryDTO): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME, params.hostName],
    queryFn: async () => {
      const response = await GetIncidentsByUnit(params);
      return response;
    },
    refetchOnMount: 'always'
  });
};

export const useCreateIncident = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateIncidentPayload) => createIncident(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    },
    onError: (error) => {
      console.error('Error during createIncident mutation:', error);
    }
  });
};

export const useUpdateIncidentPriority = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (priority: string) => updateIncidentPriority(id, priority),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, id] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    },
    onError: (error) => {
      console.error('Error updating incident priority:', error);
    }
  });
};

export const useGetIncidentById = (id: string): UseQueryResult<any> => {
  return useQuery({
    queryKey: [QueryKeys.SINGLE_INCIDENT, id],
    queryFn: async () => {
      const response = await getIncidentById(id);
      return response;
    },
    enabled: !!id
  });
};

export const useGetIncidentByIncidentIdMutation = () => {
  return useMutation({
    mutationFn: async (incidentId: string) => {
      const response = await getIncidentByIncidentId(incidentId);
      return response;
    }
  });
};

export const useUpdateIncidentStatus = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: string) => updateIncidentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, id] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    }
  });
};

export const useGetNextStatus = (id: string) => {
  return useQuery({
    queryKey: [QueryKeys.NEXT_STATUS, id],
    queryFn: () => getNextIncidentStatus(id),
    enabled: !!id
  });
};

export const useGetComments = (incidentId: string) => {
  return useQuery({
    queryKey: [QueryKeys.COMMENTS, incidentId],
    queryFn: () =>
      getComments({
        incidentId,
        orderBy: 'createdAt',
        sortOrder: 'desc'
      }),
    enabled: !!incidentId
  });
};

export const useDeleteIncidentComment = (incidentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteIncidentComment(incidentId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.COMMENTS, incidentId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, incidentId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    }
  });
};

export const useCreateIncidentComment = (incidentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CommentPayload) => {
      const cleanPayload: CommentPayload = {
        comment: payload.comment,
        attachments: payload.attachments || []
      };

      const response = await createIncidentComment(incidentId, cleanPayload);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.COMMENTS, incidentId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, incidentId] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    },
    onError: (error) => {
      console.error('Error creating comment:', error);
      throw error;
    }
  });
};

export const useUpdateIncident = (id: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateIncidentPayload) => updateIncident(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.UNITS] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT_BY_UNIT_AND_HOST_NAME] });
    },
    onError: (error) => {
      console.error('Error updating incident:', error);
    }
  });
};

export const useRemoveResources = (incidentId?: string) => {
  return useMutation({
    mutationFn: async ({ fileKey }: { fileKey: string }) => {
      if (!incidentId) {
        return Promise.reject(new Error('Invalid incident ID'));
      }
      return deleteResource(incidentId, fileKey);
    },

    onError: (error) => {
      console.error('Error deleting attachment:', error);
    }
  });
};

export const useGetIncidentHistory = (id: string) => {
  return useQuery({
    queryKey: [QueryKeys.INCIDENT_HISTORY, id],
    queryFn: async () => {
      const response = await getIncidentHistory(id);
      return response.data;
    },
    enabled: !!id
  });
};

export const useGetIncidentForUnitActivity = (params: IncidentQueryForUnitActivity): UseQueryResult<any> => {
  const isParamsValid = Object.values(params).every((value) => value !== null && value !== undefined && value !== '');

  return useQuery({
    queryKey: [params],
    queryFn: async () => {
      const response = await getIncidentsForUnitActivity(params);
      return response.data;
    },
    enabled: isParamsValid,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });
};
