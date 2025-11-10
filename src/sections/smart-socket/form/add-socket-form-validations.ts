import * as Yup from 'yup';

export const AddSocketFormSchema = Yup.object().shape({
  name: Yup.string().max(255).required('Device name is required'),
  deviceEUI: Yup.string().max(255).required('Device EUI is required'),
  unitNumber: Yup.string().max(255).required('Unit Number is required'),
  zoneId: Yup.string().max(255).required('Zone is required'),
  deviceProfileId: Yup.string().max(255).required('Device Profile is required'),
  type: Yup.string().required('Device Type is required')
});
