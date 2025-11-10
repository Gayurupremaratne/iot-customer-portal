export const findItem = (array: any[], label: string) => {
  const item = array.find((item) => item.label === label);
  return item?.label;
};

export const findItemId = (array: any[], label: string) => {
  const item = array.find((item) => item.label === label);
  return item?.value;
};

export const findItemById = (array: any[], id: string) => {
  const item = array.find((item) => item.value === id);
  return item?.label;
};
