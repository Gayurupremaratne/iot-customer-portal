import { ISSUE_TYPES } from 'views/incident/constants/issue-types';

// Incident Status Types
export type IncidentStatus = 'created' | 'pending' | 'in_progress' | 'completed' | 'cancelled';

// Status Configuration for Incidents
export type StatusConfig = {
  [K in IncidentStatus]: {
    color: 'primary' | 'warning' | 'info' | 'success' | 'error';
    label: string;
    variant: 'filled';
  };
};

// User Type
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role?: string;
  avatarUrl?: string;
}

// Priority Type
export interface Priority {
  uniqueId: string;
  name: string;
  description?: string;
  color: string;
  creationDate?: Date;
  team?: string;
}

// Comment Type
export interface Comment {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
  updatedBy: User;
  comment: string;
  attachments: Attachment[];
}

// Tag Type
export interface Tag {
  uniqueId: string;
  name: string;
  color: string;
  creationDate?: Date;
  team?: string;
}

// Attachment Type
export interface Attachment {
  id?: any;
  resourceName: string;
  resourceType: string;
  resourceLink: string;
  size?: string;
}

export type StatusType = any;

// Dropdown Props for Priorities or Other Options
export interface PriorityDropDownProps {
  value: string | number;
  label: string;
  color: string;
}

// Assignee Option for Dropdowns
export interface AssigneeOption {
  value: string;
  label: string;
}

// Incident Type
interface IncidentComment {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string | User;
  updatedBy: string | User;
  comment: string;
  attachments: Attachment[];
}

export interface Incident {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: User;
  updatedBy: User;
  title: string;
  assignedTo: User;
  description: string;
  priority: string;
  organizationId: string;
  siteId: string;
  assetId: string;
  alertId: string;
  unitNumber: number;
  hostName: string;
  alertType: string;
  issueType: string;
  serviceRequestId: string | null;
  status: string;
  comments: IncidentComment[];
  resources: Attachment[];
  incidentId: string | null;
  assignedToFullName: string;
  createdByFullName: string;
  units: number[];
}

export interface IncidentResponse {
  data: Incident;
}

// API Incident Response for List Requests
export interface ApiIncidentResponse {
  results: {
    data: Incident;
  }[];
  pageTotal: number;
  total: number;
  perPage: number;
  currentPage: number;
  hostName?: string;
  unitNumber?: any;
  alertType?: 'string';
  incidentId: string | null;
  hasServiceRequest?: boolean;
}

// Incident Query DTO for API Requests
export interface IncidentQueryDTO {
  page: number;
  pageSize: number;
  orderBy?: string;
  sortOrder?: string;
  title?: string;
  status?: string;
  priority?: string;
  hostName?: string;
  organizationId?: string | null;
  unitNumber?: number;
  alertType?: string;
  issueType?: string;
  createdBy?: string;
  updatedBy?: string;
  createdStart: string | null;
  createdEnd: string | null;
  updatedStart?: string;
  updatedEnd?: string;
  incidentId?: string;
  assignedTo?: string;
  hasServiceRequest?: boolean | null;
  siteId?: string;
}

// Form Data for Creating Incidents
export interface IncidentFormData {
  title: string;
  unitNumber: any;
  priority: string;
  assignedTo: string;
  description: string;
  hostName: string;
  alertType: string;
  alertId: string;
  organizationId: string;
  event: 'CREATE_INCIDENT';
  attachments: string[];
  siteId?: string;
  assetId?: string;
}

// Document Item Props for Attachments
export interface DocumentItemProps {
  attachment: Attachment;
}

// Incident Attachments Props
export interface IncidentAttachmentsProps {
  attachments: Attachment[];
}

// Parameters for Fetching Comments
export interface GetCommentsParams {
  incidentId: string;
  page?: number;
  pageSize?: number;
  orderBy?: string;
  sortOrder?: string;
}

// Payload for Creating Incidents
export interface CreateIncidentPayload {
  title: string;
  assignedTo: string;
  description: string;
  priority: string;
  organizationId: string;
  siteId: string;
  assetId: string;
  alertId: string;
  event: string;
  units: number[] | null;
  attachments: Attachment[];
  hostName: string;
  alertType: string;
  status?: string;
  incidentId?: string;
}

export interface TransformedIncident extends Incident {
  assignedTo: any;
  hostName: string;
}

export interface Resource {
  id?: string;
  resourceName: string;
  resourceLink: string;
  resourceType: string;
  size?: string;
}

export interface CommentResponseType {
  data: {
    results: Array<{
      data: {
        id: string;
        createdAt: string;
        updatedAt: string;
        createdBy: User;
        updatedBy: User;
        comment: string;
        attachments: any;
        resources: Resource[];
      };
    }>;
  };
}

export interface CommentResponse {
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    createdBy: User;
    updatedBy: User;
    comment: string;
    resources: Resource[];
  };
}

export interface CreateIncidentCommentFunction {
  (id: string, payload: CommentPayload): Promise<CommentResponse>;
}

export interface AttachmentPayload {
  resourceName: string;
  resourceType: string;
  resourceLink: string;
}

export interface CommentPayload {
  comment: string;
  attachments: AttachmentPayload[];
}

export interface CommentCreateResponse {
  data: {
    id: string;
    createdAt: string;
    updatedAt: string;
    createdBy: {
      id: string;
      firstName: string;
      lastName: string;
      fullName: string;
    };
    updatedBy: {
      id: string;
      firstName: string;
      lastName: string;
      fullName: string;
    };
    comment: string;
    resources: Array<{
      id: string;
      resourceName: string;
      resourceLink: string;
      resourceType: string;
    }>;
  };
}
export interface IncidentQueryForUnitActivity {
  unitNumber: number;
  hostName: string;
  startDate?: string;
  endDate?: string;
  issueTypes?: ISSUE_TYPES;
}

// Incident get by Unit and hotname Query DTO for API Requests
export interface IncidentByUnitQueryDTO {
  hostName?: string;
}
