export interface UserActivityLogPayload {
  username: string;
  actionDescription: string;
  hostName?: string;
  unitNumber?: number;
}

export interface GetActivityLogParams {
  hostName: string;
  startDate?: string;
  endDate?: string;
  username?: string | null;
  unitNumber: number | null;
  pageNumber?: number;
  perPage?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
