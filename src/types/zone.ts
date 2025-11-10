import { Site } from './site';

export interface Zone {
  id?: string;
  name: string;
  siteId: string;
  site?: Site;
  zoneId?: string;
}

export interface ZoneParams {
  perPage: number;
  pageNumber: number;
  zoneName?: string | null;
  sortBy?: string | null;
  filterBy?: number;
  hostName?: string;
}
