// ==============================|| TYPES - CUSTOMER  ||============================== //

export interface CustomerProps {
  modal: boolean;
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female'
}

export interface Customer {
  id?: string;
  name: string;
  status?: CustomerStatus | null;
  groupId?: string;
  masterOrganization?: boolean;
  logoKey?: string | null;
  createdAt?: Date | string | number;
  updatedAt?: Date;
  deletedAt?: Date;
}

export enum CustomerStatus {
  ACTIVE = 'ACTIVE',
  DISABLED = 'DISABLED'
}

export interface CustomerOption {
  id: string;
  label: string;
}
