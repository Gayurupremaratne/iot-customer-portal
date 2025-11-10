export interface Invitation {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  status?: string;
  emailSentAt?: Date | null;
  roleId?: number;
  organizationId?: string;
  siteIds: string[];
}

export enum ACCESS_TYPE {
  ALL_ORG_ACCESS = 'ALL_ORG_ACCESS',
  SPECIFIC_ORG_ACCESS = 'SPECIFIC_ORG_ACCESS',
  SITE_LEVEL_ACCESS = 'SITE_LEVEL_ACCESS'
}
