import { ServicePathPrefix } from 'types/config';

const API = {
  GET_INCIDENTS: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents/`,
    method: 'GET'
  },
  GET_INCIDENTS_BY_UNIT: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents/unit`,
    method: 'GET'
  },
  CREATE_INCIDENT: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents`,
    method: 'POST'
  },
  UPDATE_INCIDENT: {
    path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}`,
    method: 'PATCH'
  },
  GET_INCIDENTS_BY_ID: {
    path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}`,
    method: 'GET'
  },
  GET_INCIDENTS_BY_INCIDENT_ID: {
    path: (incidentId: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/incidentId/${incidentId}`,
    method: 'GET'
  },
  UPDATE_INCIDENT_STATUS: {
    path: (id: string, status: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/status-update/${status}`,
    method: 'PATCH'
  },
  UPDATE_INCIDENT_PRIORITY: {
    path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/priority-update`,
    method: 'PATCH'
  },
  GET_NEXT_STATUS: {
    path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/next-status`,
    method: 'GET'
  },
  GET_PRIORITIES: {
    path: (teamId: string) => `${ServicePathPrefix.ADMIN_SERVICE}/incidents/team/${teamId}/priority/`,
    method: 'GET'
  },
  GET_USERS: {
    path: (teamId: string) => `${ServicePathPrefix.ADMIN_SERVICE}/incidents/team/${teamId}/user`,
    method: 'GET'
  },
  GET_TAGS: {
    path: (teamId: string) => `${ServicePathPrefix.ADMIN_SERVICE}/incidents/team/${teamId}/tag`,
    method: 'GET'
  },
  RESOURCES: {
    ADD: {
      path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/resources`,
      method: 'POST'
    },
    DELETE: {
      path: (id: string, resourceId: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/resources/${resourceId}`,
      method: 'DELETE'
    }
  },
  COMMENTS: {
    LIST: {
      path: (incidentId: string) => `${ServicePathPrefix.IMS_SERVICE}/comments?incidentId=${incidentId}`,
      method: 'GET'
    },
    CREATE: {
      path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/comments`,
      method: 'POST'
    },
    UPDATE: {
      path: (id: string, commentId: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/comments/${commentId}`,
      method: 'PATCH'
    },
    DELETE: {
      path: (id: string, commentId: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/comments/${commentId}`,
      method: 'DELETE'
    },
    GET_DETAILS: {
      path: (id: string, commentId: string) => `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/comments/${commentId}`,
      method: 'GET'
    },
    DELETE_RESOURCE: {
      path: (id: string, commentId: string, resourceId: string) =>
        `${ServicePathPrefix.IMS_SERVICE}/incidents/${id}/comments/${commentId}/resources/${resourceId}`,
      method: 'DELETE'
    }
  },
  INCIDENT_HISTORY: {
    path: (id: string) => `${ServicePathPrefix.IMS_SERVICE}/incident-record-history/incident/${id}`,
    method: 'GET'
  },
  GET_INCIDENTS_FOR_UNIT_ACTIVITY: {
    path: `${ServicePathPrefix.IMS_SERVICE}/incidents/unitActivity/stats`,
    method: 'GET'
  }
};

export default API;
