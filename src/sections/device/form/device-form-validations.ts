import * as Yup from 'yup';

export const DeviceSchema = Yup.object().shape({
  name: Yup.string().max(255).required('Device name is required'),
  deviceTypeId: Yup.string().required('Device Type is required'),
  deviceEUI: Yup.string().max(255).required('Device EUI is required'),
  unitNumber: Yup.string().max(255).required('Unit Number is required'),
  zoneId: Yup.string().max(255).required('Zone is required'),
  comProtocolId: Yup.string().max(255).required('Protocol is required'),
  attributeIds: Yup.array().min(1, 'Attributes are required').nullable(),
  deviceProfileId: Yup.string().max(255).required('Device Profile is required')
});
