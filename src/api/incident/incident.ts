import { AxiosResponse } from 'axios';
import {
  ApiIncidentResponse,
  CommentPayload,
  CreateIncidentPayload,
  GetCommentsParams,
  Incident,
  IncidentQueryForUnitActivity,
  IncidentByUnitQueryDTO,
  IncidentQueryDTO
} from 'types/incident';
import API from './constants';
import axiosServices from 'utils/axios';

export const GetIncidents = async (payload: IncidentQueryDTO): Promise<ApiIncidentResponse> => {
  const { data } = await axiosServices(API.GET_INCIDENTS.path, {
    method: API.GET_INCIDENTS.method,
    params: payload,
    headers: {
      accept: '*/*',
      'Content-Type': 'application/json'
    }
  });
  return data;
};

export const GetIncidentsByUnit = async (payload: IncidentByUnitQueryDTO): Promise<any> => {
  const { data } = await axiosServices(API.GET_INCIDENTS_BY_UNIT.path, {
    method: API.GET_INCIDENTS_BY_UNIT.method,
    params: payload,
    headers: {
      accept: '*/*',
      'Content-Type': 'application/json'
    }
  });
  return data.data;
};

export const createIncident = async (payload: CreateIncidentPayload) => {
  return await axiosServices(API.CREATE_INCIDENT.path, {
    method: API.CREATE_INCIDENT.method,
    data: payload
  });
};

export const updateIncidentPriority = async (id: string, priority: string) => {
  return await axiosServices(API.UPDATE_INCIDENT_PRIORITY.path(id), {
    method: API.UPDATE_INCIDENT_PRIORITY.method,
    data: { priority }
  });
};

export const updateIncident = async (id: string, payload: CreateIncidentPayload) => {
  return await axiosServices(API.UPDATE_INCIDENT.path(id), {
    method: API.UPDATE_INCIDENT.method,
    data: payload
  });
};

export const updateIncidentStatus = async (id: string, status: string) => {
  return await axiosServices(API.UPDATE_INCIDENT_STATUS.path(id, status), {
    method: API.UPDATE_INCIDENT_STATUS.method
  });
};

export const getNextIncidentStatus = async (id: string) => {
  return await axiosServices(API.GET_NEXT_STATUS.path(id), {
    method: API.GET_NEXT_STATUS.method
  });
};

export const getIncidentById = async (id: string): Promise<AxiosResponse<Incident>> => {
  return await axiosServices(API.GET_INCIDENTS_BY_ID.path(id), {
    method: API.GET_INCIDENTS_BY_ID.method
  });
};

export const getIncidentByIncidentId = async (incidentId: string): Promise<AxiosResponse<any>> => {
  return await axiosServices(API.GET_INCIDENTS_BY_INCIDENT_ID.path(incidentId), {
    method: API.GET_INCIDENTS_BY_INCIDENT_ID.method
  });
};

export const getComments = async (params: GetCommentsParams) => {
  return await axiosServices(API.COMMENTS.LIST.path(params.incidentId), {
    method: API.COMMENTS.LIST.method,
    params: {
      page: params.page || 1,
      pageSize: params.pageSize || 100,
      orderBy: params.orderBy || 'createdAt',
      sortOrder: params.sortOrder || 'desc'
    }
  });
};

export const createIncidentComment = async (id: string, payload: CommentPayload) => {
  try {
    const response = await axiosServices(API.COMMENTS.CREATE.path(id), {
      method: API.COMMENTS.CREATE.method,
      data: payload
    });
    return response;
  } catch (error) {
    console.error('Error in createIncidentComment:', error);
    throw error;
  }
};

export const deleteIncidentComment = async (incidentId: string, commentId: string) => {
  return await axiosServices(API.COMMENTS.DELETE.path(incidentId, commentId), {
    method: API.COMMENTS.DELETE.method
  });
};

export const getCommentDetails = async (incidentId: string, commentId: string) => {
  return await axiosServices(API.COMMENTS.GET_DETAILS.path(incidentId, commentId), {
    method: API.COMMENTS.GET_DETAILS.method
  });
};

export const deleteCommentResource = async (incidentId: string, commentId: string, resourceId: string) => {
  return await axiosServices(API.COMMENTS.DELETE_RESOURCE.path(incidentId, commentId, resourceId), {
    method: API.COMMENTS.DELETE_RESOURCE.method
  });
};

export const deleteResource = async (incidentId: string, fileKey: string) => {
  return await axiosServices(API.RESOURCES.DELETE.path(incidentId, fileKey), {
    method: API.RESOURCES.DELETE.method
  });
};

export const deleteComment = async (incidentId: string, commentId: string) => {
  return await axiosServices(API.COMMENTS.DELETE.path(incidentId, commentId), {
    method: API.COMMENTS.DELETE.method
  });
};

export const getIncidentHistory = async (id: string) => {
  return await axiosServices(API.INCIDENT_HISTORY.path(id), {
    method: API.INCIDENT_HISTORY.method,
    headers: {
      accept: '*/*'
    }
  });
};

export const getIncidentsForUnitActivity = async (payload: IncidentQueryForUnitActivity): Promise<any> => {
  const { data } = await axiosServices(API.GET_INCIDENTS_FOR_UNIT_ACTIVITY.path, {
    method: API.GET_INCIDENTS_FOR_UNIT_ACTIVITY.method,
    params: payload
  });
  return data;
};
