import _ from 'lodash';
import moment from 'moment';
import 'moment-timezone';

export const capitalizeFirstLetter = (inputString: string): string => {
  const capitalizedString = inputString?.charAt(0).toUpperCase() + inputString?.slice(1).toLowerCase();
  return capitalizedString;
};

export const capitalizeEachWord = (inputString: string | undefined): string => {
  const words = (inputString || '').split(' ').map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
  return words.join(' ');
};

export const convertSnakeToWords = (inputString: string | undefined): string => {
  return (inputString || '').split('_').join(' ');
};

export const TimeFormat = 'MM/DD/YYYY HH:mm:ss';

export const TimeFormatWithSeconds = 'MM/DD/YYYY HH:mm';

export const formatDateTime = (date: Date | string, type: 'date' | 'datetime' | 'datetime-no-seconds'): string => {
  let formatString: string;

  if (type === 'date') {
    formatString = 'MM/DD/YYYY';
  } else if (type === 'datetime-no-seconds') {
    formatString = TimeFormatWithSeconds;
  } else {
    formatString = TimeFormat;
  }

  return moment(date).format(formatString);
};

export function trimAllStringFields<T extends Record<string, any>>(obj: T): T {
  return _.mapValues(obj, (value) => (typeof value === 'string' ? _.trim(value) : value)) as T;
}

export const formatTimeWithTimezone = (timezone?: string): string => {
  if (!timezone) {
    return '';
  }
  return moment().tz(timezone).format('HH:mm MM/DD/YYYY');
};
