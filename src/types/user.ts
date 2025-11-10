import { UseParams } from './common';
import { Customer } from './customer';

interface UserSiteAccess {
  hostName: string | null;
  accessType: 'SPECIFIC_ORG_ACCESS' | 'SITE_LEVEL_ACCESS';
  organizationId: string;
}

export interface User {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId?: string | number;
  role_id?: number;
  organizationId: string;
  status?: string;
  createdAt?: Date;
  organization?: Customer;
  role?: {
    id: string;
    name: string;
  };
  siteIds?: string[];
  UserSiteAccess?: UserSiteAccess[];
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED'
}

export enum RoleType {
  root = 1,
  admin = 2,
  'site-owner' = 3,
  'engineering-assistant' = 4,
  'technician' = 5
}

export const reservedRoles = [
  RoleType[RoleType.root],
  RoleType[RoleType.admin],
  RoleType[RoleType['site-owner']],
  RoleType[RoleType['engineering-assistant']],
  RoleType[RoleType.technician]
];

export interface UserUseParams extends UseParams {
  organizationId?: string;
  enabled?: boolean;
}
