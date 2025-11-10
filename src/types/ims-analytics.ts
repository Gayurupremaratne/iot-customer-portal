export interface IMSAnalyticsResponse {
  current: {
    avg_mtta_ms: number;
    avg_mttr_ms: number;
    active_incidents: number;
    sla_compliance: number;
  };
  previous: {
    avg_mtta_ms: number;
    avg_mttr_ms: number;
    active_incidents: number;
    sla_compliance: number;
  };
  deviation: {
    mtta: number | 'NaN';
    mttr: number | 'NaN';
    sla_compliance: number | 'NaN';
  };
  currentActiveIncidentsPriorities: {
    p1: number;
    p2: number;
    p3: number;
  };
}

export interface IMSAnalyticsQueryDTO {
  title?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  hostName?: string;
  organizationId?: string;
  unitNumber?: number;
  alertType?: string;
  incidentId?: string;
  priority?: string;
  assignedTo?: string;
  createdBy?: string;
  updatedBy?: string;
  createdStart?: string;
  createdEnd?: string;
  updateStart?: string;
  updateEnd?: string;
  hasServiceRequest?: boolean;
  incidentTimelineStatus?: string;
}

export interface IMSTimelineQueryDTO {
  organizationId?: string;
  hostName?: string;
  createdStart?: string;
  createdEnd?: string;
  incidentTimelineStatus?: string;
  priority?: string;
  createdBy?: string;
}

export interface IMSResolutionQueryDTO {
  organizationId?: string;
  hostName?: string;
  createdStart?: string;
  createdEnd?: string;
  priority?: string;
  createdBy?: string;
}

export interface ActiveIncidentsQueryDTO {
  organizationId?: string;
  hostName?: string;
  createdStart?: string;
  createdEnd?: string;
  tableStatus?: string | null;
  priority?: string;
  page?: number;
  pageSize?: number;
  orderBy: string | null;
  createdBy?: string;
}

export interface IMSTimelineResponse {
  open: {
    on_target: number;
    overdue: number;
  };
  in_progress: {
    on_target: number;
    overdue: number;
  };
  under_review: {
    on_target: number;
    overdue: number;
  };
  resolved: {
    on_target: number;
    overdue: number;
  };
}

export interface IMSResolutionResponse {
  created: {
    on_target: number;
    overdue: number;
  };
  customer_validation_in_progress: {
    on_target: number;
    overdue: number;
  };
  customer_protection_action_in_progress: {
    on_target: number;
    overdue: number;
  };
  resolution_in_progress: {
    on_target: number;
    overdue: number;
  };
}

export interface ActiveIncident {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy: IMSUser;
  updatedBy: IMSUser;
  title: string;
  assignedTo: IMSUser;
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
  serviceRequestId?: string | null;
  status: string;
  incidentId: string;
  assignedToFullName?: string;
}

export interface IMSUser {
  id?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phoneNumber: number;
  organizationId: string;
  UserPushToken?: string;
}
