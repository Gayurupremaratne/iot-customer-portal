import { useQuery } from '@tanstack/react-query';
import { GetIncidents } from 'api/incident/incident';
import { IncidentQueryDTO } from 'types/incident';

export interface CheckIncidentParams {
  hostName: string;
  alertType: string;
  unitId?: string | number;
}

export interface IncidentData {
  id: string;
  hostName: string;
  incidentId: string;
  status: string;
}

export const useCheckExistingIncident = (params: CheckIncidentParams) => {
  const { hostName, alertType, unitId } = params;

  const enabled = Boolean(hostName && alertType);

  const queryParams: IncidentQueryDTO = {
    hostName,
    alertType,
    unitNumber: unitId ? Number(unitId) : undefined,
    page: 1,
    pageSize: 1,
    createdStart: null,
    createdEnd: null
  };

  return useQuery({
    queryKey: ['CheckExistingIncident', queryParams],
    queryFn: async () => {
      try {
        const response = await GetIncidents(queryParams);
        if (response?.results?.[0]?.data) {
          const incident = response.results[0].data;
          // Only return the incident if status is not REJECT or END
          if (incident.status !== 'REJECT' && incident.status !== 'END') {
            return incident;
          }
        }
        return null;
      } catch (error) {
        console.error('Error checking incident:', error);
        throw error;
      }
    },
    enabled,
    retry: false,
    gcTime: 60000,
    staleTime: 30000
  });
};
