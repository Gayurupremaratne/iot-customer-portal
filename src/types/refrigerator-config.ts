export interface RefrigeratorConfig {
  id: string;
  hostName: string;
  emailEnabledUserIds?: string[];
  smsEnabledUserIds?: string[];
  isEmailEnabled: boolean;
  isSMSEnabled: boolean;
  upperThreshold: number;
  lowerThreshold: number;
  upperThresholdBuffer: number;
  lowerThresholdBuffer: number;
  createdAt: string;
  updatedAt: string;
}

export interface RefrigeratorConfigFormValues {
  hostName: string;
  emailEnabledUserIds: string[];
  smsEnabledUserIds: string[];
  isEmailEnabled: boolean;
  isSMSEnabled: boolean;
  upperThreshold: number;
  lowerThreshold: number;
  upperThresholdBuffer: number;
  lowerThresholdBuffer: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateRefrigeratorConfigPayload extends RefrigeratorConfigFormValues {
  id: string;
}
