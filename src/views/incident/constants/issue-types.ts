export enum ISSUE_TYPES {
  NOT_COOLING = 'not_cooling',
  NOT_HEATING = 'not_heating',
  VENTILATION_ISSUE = 'ventilation',

  RTU_OFFLINE = 'rtu_offline',
  COMMUNICATION_ISSUE = 'communication',
  GROUND_LEAK = 'ground_leak',

  SITE_POWER_ISSUE = 'site_power',
  EQUIPMENT_ISSUE = 'equipment',
  NETWORK_ISSUE = 'network',

  SENSOR_ISSUE = 'sensor',
  CALIBRATION_ISSUE = 'calibration',

  HIGH_HUMIDITY = 'high_humidity',
  SITE_NOT_COMFORTABLE = 'site_not_comfortable',
  CUSTOMER_COMPLAINT_EMAIL = 'customer_complaint_email',
  CUSTOMER_COMPLAINT_CALL = 'customer_complaint_call',

  FIRE_ALARM_ISSUE = 'fire_alarm',
  MAINTENANCE_ISSUE = 'maintenance',
  WATER_LEAK_REPORTED = 'water_leak_reported',
  MECHANICAL_CONTRACTOR_ISSUE = 'mechanical_contractor'
}
