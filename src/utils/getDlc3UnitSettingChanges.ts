import { unitSettingDisplayValues } from 'types/common';

export const getDlc3UnitSettingChanges = (oldObj: any, newObj: any, fieldsConfig: any) => {
  const changes: any = [];
  const config = fieldsConfig[0];

  // Loop through each form
  Object.keys(config).forEach((formName) => {
    const formConfig = config[formName];

    // Check if the form has subforms
    const hasSubforms = Object.values(formConfig).some((value) => typeof value === 'object' && !Array.isArray(value));

    if (hasSubforms) {
      // Handle forms with subforms (like TemperatureSettings with Cool and Warm)
      Object.keys(formConfig).forEach((subformName) => {
        const subformFields = formConfig[subformName];

        // Skip if not an object
        if (typeof subformFields !== 'object' || Array.isArray(subformFields)) {
          return;
        }

        // Map form/subform to data path in the objects
        let dataPath;

        switch (formName) {
          case 'TemperatureSettings':
            switch (subformName) {
              case 'Cool':
                dataPath = 'cool_setting';
                break;
              case 'Warm':
                dataPath = 'warm_setting';
                break;
              default:
                dataPath = '';
            }
            break;

          case 'PowerSettings':
            switch (subformName) {
              case 'CoolingPowerInformation':
                dataPath = 'power_information.cooling_power_information';
                break;
              case 'HeatingPowerInformation':
                dataPath = 'power_information.heating_power_information';
                break;
              default:
                dataPath = '';
            }
            break;

          case 'Override':
            dataPath = 'override_settings';
            break;

          case 'SupplySensorSettings':
            dataPath = 'supply_sensor';
            break;

          case 'TemperatureVariables':
            dataPath = 'temp_switch_params';
            break;

          case 'FanSettings':
            dataPath = 'fan_settings';
            break;
          case 'AlertSettings':
            switch (subformName) {
              case 'TemperatureAlertSettings':
                dataPath = 'alert_setting.temperature_alert';
                break;
              default:
                dataPath = '';
            }
            break;
          case 'AuxSettings':
            switch (subformName) {
              case 'AuxSettings':
                dataPath = 'aux_settings';
                break;
              default:
                dataPath = '';
            }
            break;
          default:
            dataPath = '';
        }

        if (!dataPath) {
          return;
        }

        // Check each field in the subform
        Object.keys(subformFields).forEach((fieldKey) => {
          const fieldLabel = subformFields[fieldKey];

          // Get the field value from both objects
          const oldValue = getNestedValue(oldObj.data, dataPath.split('.').concat(fieldKey));

          const newValue = getNestedValue(newObj.data, dataPath.split('.').concat(fieldKey));

          if (oldValue !== newValue) {
            changes.push({
              form: getUnitSettingDisplayValues(formName),
              subform: subformName === formName ? null : getUnitSettingDisplayValues(subformName),
              field: fieldKey,
              label: fieldLabel,
              oldValue: oldValue === undefined ? 'N/A' : String(getUnitSettingDisplayValues(oldValue)),
              newValue: newValue === undefined ? 'N/A' : String(getUnitSettingDisplayValues(newValue))
            });
          }
        });
      });
    } else {
      // Handle simple forms without subforms(witthout objects)
      Object.keys(formConfig).forEach((fieldKey) => {
        const fieldLabel = formConfig[fieldKey];

        const oldValue = oldObj.data[fieldKey];
        const newValue = newObj.data[fieldKey];

        if (oldValue !== newValue) {
          changes.push({
            form: getUnitSettingDisplayValues(formName),
            subform: null,
            field: fieldKey,
            label: fieldLabel,
            oldValue: oldValue === undefined ? 'N/A' : String(getUnitSettingDisplayValues(oldValue)),
            newValue: newValue === undefined ? 'N/A' : String(getUnitSettingDisplayValues(newValue))
          });
        }
      });
    }
  });

  // Special handling for occupancy settings
  if (oldObj.data.occupancy_setting && newObj.data.occupancy_setting) {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    const normalizeScheduleItem = (s: any) => ({
      uuid: s?.uuid ?? '',
      start_time: s?.start_time ?? '',
      end_time: s?.end_time ?? '',
      temp: typeof s?.temp === 'number' ? s.temp : Number(s?.temp),
      description: s?.description ?? '',
      rowId: s?.rowId ?? s?.row_id ?? 0,
      createdAt: s?.createdAt ?? s?.created_at ?? ''
    });

    const buildScheduleMap = (arr: any[] = []) => {
      const map = new Map<string, any>();
      arr.forEach((s, idx) => {
        const n = normalizeScheduleItem(s);
        const key = n.uuid || `${n.start_time}|${n.end_time}|${n.temp}|${n.description}|${idx}`;
        map.set(key, n);
      });
      return map;
    };

    const schedulesEqual = (a: any[] = [], b: any[] = []) => {
      const mapA = buildScheduleMap(a);
      const mapB = buildScheduleMap(b);
      if (mapA.size !== mapB.size) {
        return false;
      }
      for (const [key, sA] of mapA) {
        const sB = mapB.get(key);
        if (!sB) {
          return false;
        }
        if (sA.start_time !== sB.start_time) {
          return false;
        }
        if (sA.end_time !== sB.end_time) {
          return false;
        }
        if (Number(sA.temp) !== Number(sB.temp)) {
          return false;
        }
        if (sA.description !== sB.description) {
          return false;
        }
        if (sA.rowId !== sB.rowId) {
          return false;
        }
      }
      return true;
    };

    days.forEach((day) => {
      const oldDay = oldObj.data.occupancy_setting[day];
      const newDay = newObj.data.occupancy_setting[day];
      // if any chnges then show start and  end time
      if (
        oldDay.start_time !== newDay.start_time ||
        oldDay.end_time !== newDay.end_time ||
        !schedulesEqual(oldDay.schedule, newDay.schedule)
      ) {
        changes.push({
          form: 'Occupancy Settings',
          subform: day.charAt(0).toUpperCase() + day.slice(1),
          field: 'start_time',
          label: 'Start Time',
          oldValue: oldDay.start_time || 'N/A',
          newValue: newDay.start_time || 'N/A'
        });
        changes.push({
          form: 'Occupancy Settings',
          subform: day.charAt(0).toUpperCase() + day.slice(1),
          field: 'end_time',
          label: 'End Time',
          oldValue: oldDay.end_time || 'N/A',
          newValue: newDay.end_time || 'N/A'
        });
      }

      // Handle schedule changes
      if (!schedulesEqual(oldDay.schedule, newDay.schedule)) {
        changes.push({
          form: 'Occupancy Settings',
          subform: day.charAt(0).toUpperCase() + day.slice(1),
          field: 'schedule',
          label: 'Schedule',
          oldValue: JSON.stringify(oldDay.schedule),
          newValue: JSON.stringify(newDay.schedule),
          isSchedule: true,
          oldSchedule: oldDay.schedule,
          newSchedule: newDay.schedule
        });
      }
    });
  }

  return changes;
};

const getNestedValue = (obj: any, path: any) => {
  let current = obj;
  for (const key of path) {
    if (current === undefined || current === null) {
      return undefined;
    }
    current = current[key];
  }
  return current;
};

export const getUnitSettingDisplayValues = (key: string) => {
  if (unitSettingDisplayValues.hasOwnProperty(key)) {
    // @ts-expect-error: Ignoring until types been added.
    return unitSettingDisplayValues[key];
  }
  return key;
};
