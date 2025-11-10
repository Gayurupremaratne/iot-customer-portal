import { formatDistance } from 'date-fns';

export const millisecondsToMinutes = (milliseconds: number) => {
  return milliseconds / 6000;
};

export const roundToOneDecimal = (number: number) => {
  return Number.isInteger(number) ? number : parseFloat(Number(number)?.toFixed(1));
};

export const formatTimeOrDate = (dateTime: string): string => {
  const formatedDate = new Date(dateTime);
  const now = new Date();

  let humanizedDifference = formatDistance(formatedDate, now, { addSuffix: true });

  if (humanizedDifference.includes('about')) {
    humanizedDifference = humanizedDifference.replace('about', '');
  }

  return humanizedDifference;
};

export function formatTotalTime(totalMinutes: number) {
  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${hours} hour(s) and ${minutes} minute(s)`;
  }
  return `${totalMinutes} minute(s)`;
}

export const parseTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(0, 0, 0, hours, minutes);
};

export const convertTo12HourFormat = (time24: string) => {
  const [hours, minutes] = time24.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const hours12 = hours % 12 || 12; // Convert 0 to 12 for 12 AM
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
};
