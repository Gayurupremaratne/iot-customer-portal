export function createActivityLog<T>({
  user,
  currentData,
  prevData,
  action,
  hostName,
  unitNumber,
  description
}: {
  user: { firstName?: string; lastName?: string };
  currentData: T;
  prevData?: T | null;
  action: 'UPDATE' | 'DELETE' | 'COMMAND';
  hostName?: string;
  unitNumber?: number | null;
  description?: string;
}): any | null {
  const username = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim();

  // Get hostname from URL path if not provided
  let extractedHostName = hostName;
  if (!extractedHostName && typeof window !== 'undefined') {
    const pathParts = window.location.pathname.split('/');
    // Find the first non-empty part that's not 'site' or 'dashboard'
    extractedHostName = pathParts.find((part) => part && part !== 'site' && part !== 'dashboard');
  }

  if (action === 'UPDATE') {
    const changes = prevData ? getDiff(prevData, currentData) : {};

    const keysToSkip = ['attributeObjects', 'deviceTypeObjects'];

    const description =
      Object.entries(changes)
        .filter(([key]) => !keysToSkip.includes(key))
        .map(([key, [before, after]]) => {
          if (before == null || after == null) {
            return null;
          }

          let beforeFmt: string;
          let afterFmt: string;

          if (key === 'deviceTypeId') {
            beforeFmt = getDeviceTypeLabel(before, prevData as any);
            afterFmt = getDeviceTypeLabel(after, prevData as any);
          } else if (key === 'attributeIds') {
            beforeFmt = getAttributeLabels(before, prevData as any);
            afterFmt = getAttributeLabels(after, prevData as any);
          } else if (key === 'tags') {
            const rawBefore = Array.isArray(before) && before.length === 0 && (prevData as any)?.tags ? (prevData as any).tags : before;
            beforeFmt = getTagLabels(rawBefore);
            afterFmt = getTagLabels(after);
          } else {
            beforeFmt = formatValue(before);
            afterFmt = formatValue(after);
          }

          if (beforeFmt === afterFmt) {
            return null;
          }

          const readableKey = key
            .split('.')
            .map((p) => {
              if (p === 'attributeIds') {
                return 'Device Attributes';
              }
              return p.replace(/_/g, ' ').charAt(0).toUpperCase() + p.slice(1);
            })
            .join(' → ');

          return `"${readableKey}" changed from "${beforeFmt}" to "${afterFmt}"`;
        })
        .filter(Boolean)
        .join('; ') || 'No changes detected';
    return { username, hostName: extractedHostName, unitNumber, actionDescription: description };
  }

  if (action === 'DELETE') {
    const log = {
      username,
      hostName: extractedHostName,
      unitNumber,
      actionDescription: description
    };
    return log;
  }

  if (action === 'COMMAND') {
    const log = {
      username,
      hostName: extractedHostName,
      unitNumber,
      actionDescription: description
    };
    return log;
  }

  return null;
}

function getDiff<T>(oldData: T, newData: T): Record<string, [any, any]> {
  const diff: Record<string, [any, any]> = {};

  const newDataKeys = Object.keys(newData as object);
  const oldDataKeys = Object.keys(oldData as object);
  const allKeys = Array.from(new Set([...newDataKeys, ...oldDataKeys]));

  if ('tagValues' in (oldData as any) && 'tagValues' in (newData as any)) {
    const oldTagValues = (oldData as any).tagValues;
    const newTagValues = (newData as any).tagValues;

    if (Array.isArray(oldTagValues) && Array.isArray(newTagValues)) {
      const oldSet = new Set(oldTagValues);
      const newSet = new Set(newTagValues);

      if (
        oldTagValues.length !== newTagValues.length ||
        oldTagValues.some((item) => !newSet.has(item)) ||
        newTagValues.some((item) => !oldSet.has(item))
      ) {
        diff.tags = [oldTagValues, newTagValues];
      }
    }
  }

  for (const key of allKeys) {
    if (key === 'tagValues') {
      continue;
    }

    const oldValue = (oldData as any)[key];
    const newValue = (newData as any)[key];

    if (oldValue === null || oldValue === undefined || newValue === null || newValue === undefined) {
      continue;
    }

    if (typeof oldValue === 'object' && typeof newValue === 'object' && !Array.isArray(oldValue) && !Array.isArray(newValue)) {
      const nestedDiff = getDiff(oldValue, newValue);

      for (const [nestedKey, values] of Object.entries(nestedDiff)) {
        diff[`${key}.${nestedKey}`] = values;
      }
    } else if (Array.isArray(oldValue) && Array.isArray(newValue)) {
      if (key === 'attributeIds' || key === 'deviceTypeId' || key === 'tags') {
        if (key === 'tags' && 'tags' in diff) {
          continue;
        }

        const oldSet = new Set(oldValue);
        const newSet = new Set(newValue);

        const oldSetSize = oldSet.size;
        const newSetSize = newSet.size;

        const hasDifference = () => {
          if (oldValue.length !== newValue.length) {
            return true;
          }
          if (oldSetSize !== newSetSize) {
            return true;
          }

          if (oldValue.some((item) => !newSet.has(item))) {
            return true;
          }

          if (newValue.some((item) => !oldSet.has(item))) {
            return true;
          }

          for (let i = 0; i < oldValue.length; i++) {
            if (oldValue[i] !== newValue[i]) {
              return true;
            }
          }

          return false;
        };

        if (hasDifference()) {
          diff[key] = [oldValue, newValue];
        }
      } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
        diff[key] = [oldValue, newValue];
      }
    } else if (!Object.is(oldValue, newValue)) {
      diff[key] = [oldValue, newValue];
    }
  }

  return diff;
}

function formatValue(value: any): string {
  if (value === null || value === undefined) {
    return 'null';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      return 'None';
    }

    if (value.some((item) => typeof item === 'object' && item !== null && 'tag' in item)) {
      return value.map((item) => (typeof item === 'object' && item !== null && 'tag' in item ? item.tag : String(item))).join(', ');
    }

    return value
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          return item.name || item.label || JSON.stringify(item);
        }
        return String(item);
      })
      .join(', ');
  }

  if (typeof value === 'object') {
    try {
      if (value && 'tag' in value) {
        return value.tag;
      }

      if (value.name) {
        return value.name;
      }
      if (value.label) {
        return value.label;
      }

      const stringified = JSON.stringify(value, null, 2);
      return stringified.length > 50 ? stringified.substring(0, 47) + '...' : stringified;
    } catch {
      return '[Object]';
    }
  }

  return String(value);
}

function getDeviceTypeLabel(deviceTypeId: any, prevData: any): string {
  if (!deviceTypeId) {
    return 'None';
  }

  if (prevData?.deviceTypeName) {
    return prevData.deviceTypeName;
  }

  let deviceTypes = prevData?.deviceTypeObjects || prevData?.deviceTypes || prevData?.deviceTypeList || [];

  if (!deviceTypes || deviceTypes.length === 0) {
    if (typeof window !== 'undefined' && (window as any).__deviceTypesList) {
      deviceTypes = (window as any).__deviceTypesList;
    }
  }

  if (Array.isArray(deviceTypeId)) {
    return deviceTypeId
      .map((id) => {
        const deviceType = deviceTypes.find((dt: any) => dt.deviceTypeId === id || dt.id === id);
        return deviceType?.name || 'Unknown Device Type';
      })
      .join(', ');
  }

  // Check if deviceTypeId is already a name
  if (typeof deviceTypeId === 'string' && deviceTypes.some((dt: any) => dt.name === deviceTypeId)) {
    return deviceTypeId;
  }

  const deviceType = deviceTypes.find((dt: any) => dt.deviceTypeId === deviceTypeId || dt.id === deviceTypeId);
  return deviceType?.name || 'Unknown Device Type';
}

function getAttributeLabels(attributeIds: any, prevData: any): string {
  if (!attributeIds) {
    return 'None';
  }
  if (Array.isArray(attributeIds) && attributeIds.length === 0) {
    return 'None';
  }

  if (prevData?.attributeNames) {
    return Array.isArray(prevData.attributeNames) ? prevData.attributeNames.join(', ') : String(prevData.attributeNames);
  }

  let attributes = prevData?.attributeList || prevData?.attributeObjects || prevData?.attributes || [];

  if (!attributes || attributes.length === 0) {
    if (typeof window !== 'undefined' && (window as any).__attributeList) {
      attributes = (window as any).__attributeList;
    }
  }

  if (Array.isArray(attributeIds)) {
    const names = attributeIds.map((id) => {
      const attribute = attributes.find(
        (attr: any) => attr.attributeId === id || attr.id === id || (typeof attr === 'string' && attr === id) || attr?.name === id
      );
      return attribute?.name || id;
    });

    const uniqueNames = [...new Set(names)];
    return uniqueNames.join(', ') || 'None';
  }

  const attribute = attributes.find(
    (attr: any) =>
      attr.attributeId === attributeIds ||
      attr.id === attributeIds ||
      (typeof attr === 'string' && attr === attributeIds) ||
      attr?.name === attributeIds
  );
  return attribute?.name || attributeIds;
}

function getTagLabels(tags: any): string {
  if (!tags) {
    return 'None';
  }
  if (Array.isArray(tags) && tags.length === 0) {
    return 'None';
  }

  if (typeof tags === 'string') {
    return tags;
  }

  if (Array.isArray(tags)) {
    const tagStrings = tags.map((tag) => {
      if (typeof tag === 'object' && tag !== null) {
        if (tag.tag) {
          return tag.tag;
        }
        if (tag.name) {
          return tag.name;
        }
        if (tag.label) {
          return tag.label;
        }
        return JSON.stringify(tag);
      }
      return String(tag);
    });

    const result = tagStrings.filter(Boolean).join(', ');
    return result || 'None';
  }

  if (typeof tags === 'object' && tags !== null) {
    if (tags.tag) {
      return tags.tag;
    }
    if (tags.name) {
      return tags.name;
    }
    if (tags.label) {
      return tags.label;
    }
    return JSON.stringify(tags);
  }

  return String(tags);
}
