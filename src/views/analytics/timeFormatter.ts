export const formatToStartOfMinuteUTC = (date?: Date | null) => {
  if (!date) {
    return undefined;
  }
  const d = new Date(date);
  d.setUTCSeconds(0, 0);
  return d.toISOString();
};
