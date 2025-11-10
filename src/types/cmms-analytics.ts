export interface CMMSAnalyticsResponse {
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
}

export interface CMMSQueryDTO {
  host_name?: string;
  start_date?: string;
  end_date?: string;
  organizationId?: string;
  createdBy?: string;
}

export interface ActiveSRsQueryDTO {
  organizationId?: string;
  host_name?: string;
  start_date?: string;
  end_date?: string;
  priority?: string;
  page?: number;
  perPage?: number;
  sort_by: string | null;
  createdBy?: string;
}

export interface CMMSTimelineResponse {
  open: {
    on_target: number;
    overdue: number;
  };
  assigned: {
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
}

export interface CMMSResolutionResponse {
  created: {
    on_target: number;
    overdue: number;
  };
  assigned: {
    on_target: number;
    overdue: number;
  };
  checked_in: {
    on_target: number;
    overdue: number;
  };
  verification_pending: {
    on_target: number;
    overdue: number;
  };
}

export interface ActiveServiceRequest {
  id: string;
  createdAt: string;
  updatedAt: string;
  arrivalTime: string;
  createdBy: string;
  createdByName: string;
  updatedBy: string;
  title: string;
  technicianId: string;
  technicianName: string;
  responsiblePersonId: string;
  responsiblePersonName: string;
  description: string;
  priority: string;
  organizationId: string;
  siteId: string;
  assetId: string;
  unitId: string;
  alertId: string;
  unitNumber: number;
  host_name: string;
  alertType: string;
  issueType: string;
  srId?: string | null;
  status: string;
  incidentId: string;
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
