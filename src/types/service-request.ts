export interface ServiceRequest {
  id: string;
  srId: string;
  incidentId: string;
  assetId: string;
  unit: {
    unitId: string;
    unitName: string;
  };
  units: number[];
  technicianId?: string;
  technicianName?: string;
  responsiblePersonId?: string;
  responsiblePersonName?: string;
  description?: string;
  costEstimate?: number;
  title: string;
  hostName: string;
  location: string;
  resolvedTime?: Date;
  checkedInTime?: Date;
  checkedOutTime?: Date;
  status: string;
  createdBy: string;
  createdByName: string;
  createdAt: Date;
  updatedBy: string;
  arrivalTime?: Date;
  resources?: any[];
  histories?: any[];
  finalMessage?: string;
  actualCost: number;
  meta: {
    prev?: string;
    next?: string;
    total: number;
    current: number;
  };
  responsibleUsers?: ResponsibleUser[];
}

export interface EmailRecipient {
  name: string;
  email: string;
}

export interface ResponsibleUser {
  id: string;
  name: string;
  email: string;
}

export interface ResponsibleUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  userType: string;
  createdAt: string;
  updatedAt: string;
}

export interface SRUnit {
  unitId: string;
  unitName: string;
}

export interface CreateServiceRequest {
  assetId?: string | undefined;
  unitId?: string | undefined;
  units?: number[] | undefined;
  incidentId?: string | undefined;
  technicianId?: string;
  description?: string;
  costEstimate?: number;
  title: string;
  hostName: string;
  locationAddress?: string;
  status: string;
  createdBy: string | undefined;
  createdByName: string | undefined;
  resources?: any[];
  histories?: any[];
  emailRecipients?: EmailRecipient[];
  createdAt: string;
}

export interface UpdateServiceRequest {
  assetId?: string | undefined;
  unitId?: string | undefined;
  units?: number[] | undefined;
  incidentId?: string | undefined;
  technicianId?: string;
  description?: string;
  costEstimate?: number;
  title: string;
  hostName: string;
  locationAddress?: string;
  resources?: any[];
  emailRecipients?: EmailRecipient[];
  updatedBy: string | undefined;
  updatedByName: string | undefined;
}

export interface AddTechnician {
  technicianId: string;
  technicianName: string;
  updatedBy: string | undefined;
  updatedByName: string | undefined;
  status: string;
}

export interface UpdateSRStatus {
  status: string;
  completedTime?: string;
  updatedBy: string | undefined;
  updatedByName: string | undefined;
  technicianId?: string;
  technicianName?: string;
  actualCost?: number;
  finalMessage?: string;
  arrivalTime?: Date | null;
}

export interface UpdateSRStatusToAck {
  status: string;
  arrivalTime: Date | undefined;
  email: string;
  token: string;
}

export interface ServiceRequestParams {
  perPage: number;
  pageNumber: number;
  sortBy?: string | null;
  technician?: string;
  dispatch?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  hostName?: string;
  createdBy?: string;
  unitId?: string;
}

export interface SRTimelineItem {
  date: string;
  history: {
    status: string;
    title: string;
    description: string;
    createdByName: string;
    date: string;
  }[];
}

export interface UploadedFile {
  resourceType: string;
  resourceName: string;
  resourceLink: string;
}

export enum SR_STATUS {
  CREATED = 'CREATED',
  ASSIGNED = 'ASSIGNED',
  REJECTED = 'REJECTED',
  ACKNOWLEDGED = 'ACKNOWLEDGED',
  CHECKED_IN = 'CHECKED_IN',
  RESOLVED = 'RESOLVED',
  VERIFICATION_PENDING = 'VERIFICATION_PENDING',
  VERIFIED = 'VERIFIED',
  CHECKED_OUT = 'CHECKED_OUT',
  COMPLETED = 'COMPLETED'
}

export interface CreateSRMessage {
  serviceRequestId: string;
  comment: string;
  resourceType: string;
  resourceLink: string;
  thumbnailImage: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  createdByRole: string | undefined;
}

export interface SRNotification {
  id: string;
  body: string | null;
  channelId: string | null;
  createdAt: Date | null;
  isRead: boolean | null;
  media: Array<string> | null;
  description: string | null;
  title: string | null;
  srTitle: string | null;
  sentAt: Date | null;
  serviceRequestId: string | null;
  serviceRequestStatus: string | null;
  status: string | null;
  subtitle: string | null;
  timingId: string | null;
  type: string | null;
  updatedAt: Date | null;
  userId: string | null;
  hostName: string | null;
}

export interface CreateSRNotification {
  message: {
    title: string;
    description: string;
  };
  timingId?: string | null;
  media: string[];
  userId?: string;
  serviceRequestId: string;
  type: string;
}

export interface NotificationDto {
  additionalInfo: string;
  description: string;
  title: string;
  sentAt: string;
  serviceRequestId: string;
  serviceRequestStatus: string;
  status: string;
  subtitle: string;
  timingId: string;
  type: string;
  updatedAt: string;
  userId: string;
}

export interface ChatTokenFetch {
  userId: string | undefined;
  role: string;
}

export interface TokenResponse {
  token: string;
}

export interface NotificationReadState {
  serviceRequestId: string;
  notificationType: string;
}

export interface UserNotificationCount {
  createdAt: string;
  totalUnreadCount: string;
  userId: string;
  updatedAt: string;
}
export interface ResourceDelete {
  fileKey: string;
}

export enum NOTIFICATION_TYPES {
  CHAT = 'CHAT',
  DETAILS_CHANGE = 'DETAILS_CHANGE'
}
