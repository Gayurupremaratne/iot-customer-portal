export interface Generator {
  data: any[];
  meta: {
    total: number;
    page: number;
    perPage: number;
  };
}

export interface GeneratorInfo {
  name: string;
  deviceEUI: string;
  siteName: string;
}

export interface GeneratorParams {
  hostname: string;
}

export interface GeneratorDownlinkParams {
  devEUI: string;
  applicationId: string;
}

export interface CreateAuxilaryDevice {
  id?: string;
  name: string | undefined;
  deviceEUI: string;
  type: string;
  typeId?: string;
  deviceProfileId: string | undefined;
  tag: string | undefined;
  unitNumber: number | undefined;
  organizationId: string | undefined;
  zoneId: string | undefined;
  hostName: string | undefined;
  orgName: string | undefined;
}

export interface AuxilaryDeviceParams {
  devEui: string;
}

export interface GetAuxilaryDeviceParams {
  applicationId: string;
  tag: string;
}
