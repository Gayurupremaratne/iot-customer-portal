import { COM_PROTOCOL, DEVICE_TYPE } from './common';
import { Site } from './site';

export interface Gateway {
  id?: string;
  name?: string;
  siteId: string;
  deviceType: DEVICE_TYPE | string;
  deviceEUI: string;
  comProtocol: COM_PROTOCOL | string;
  site?: Site;
}
