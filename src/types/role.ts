import { Permission } from './user-permissions';

export interface Role {
  id?: number;
  name: string;
  organizationId: string;
  permissionIds?: any[];
  RolePermission?: Permission[];
}

export interface RoleParams {
  perPage: number;
  pageNumber: number;
  search?: string | null;
  sortBy?: string | null;
  organizationId?: string;
}
