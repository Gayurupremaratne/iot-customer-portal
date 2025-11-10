import { UUIDRegex } from 'types/regex';
import * as Yup from 'yup';
import { PhoneNumberUtil } from 'google-libphonenumber';

const phoneUtil = PhoneNumberUtil.getInstance();

const isValidUUID = (value: string | undefined | null) => {
  if (value === null || value === undefined || value === '') {
    return true; // Optional and nullable
  }
  return UUIDRegex.test(value);
};

const demandField = (label: string) =>
  Yup.number().when('enableDemandManagement', (val, schema) => {
    const enable = Array.isArray(val) ? val[0] : val;
    return enable ? schema.required(`${label} is required`).nullable() : schema.optional().nullable();
  });

export const SiteSchema = Yup.object().shape({
  hostName: Yup.string().trim().optional(),
  organizationId: Yup.string().trim().max(255).required('Organization is required'),
  contactNumber: Yup.string()
    .trim()
    .required('Contact Number is required')
    .test('is-valid-phone', 'Invalid phone number for the selected country', function (value) {
      const { codeISO, state } = this.parent;

      // Skip validation for Puerto Rico - PR
      if (state === 'Puerto Rico - PR') {
        return true;
      }

      if (!value || !codeISO) {
        return false;
      }

      try {
        const number = phoneUtil.parse(value, codeISO);
        return phoneUtil.isValidNumberForRegion(number, codeISO);
      } catch (e) {
        return false;
      }
    }),
  email: Yup.string().trim().email('Email must be a valid email').optional().nullable(),
  currentState: Yup.string().trim().optional().nullable(),
  type: Yup.string().trim().optional().nullable(),
  nickName: Yup.lazy(() => {
    return Yup.string()
      .trim()
      .max(255, 'Nickname must be at most 255 characters')
      .required('Nickname is required')
      .test('is-not-empty', 'Nickname cannot be empty or only spaces', (value) => value !== undefined && value.trim().length > 0);
  }),
  location: Yup.string().trim().max(255).optional().nullable(),
  country: Yup.string().trim().required('Country Name is required'),
  state: Yup.string().trim().required('State name is required'),
  city: Yup.string().trim().required('City is required'),
  address1: Yup.string().trim().required('Address Line 1 is required'),
  address2: Yup.string().trim().optional(),
  serverTimezone: Yup.string().trim().required('Timezone is required'),
  zipCode: Yup.string().trim().max(255).required('Zipcode is required'),
  clubNumber: Yup.number().typeError('Club number cannot contain letters or symbols').optional().nullable(),
  externalIp: Yup.string().trim().max(50).optional().nullable(),
  portNumber: Yup.number().typeError('Port number cannot contain letters or symbols').required('Port Number is required'),
  installType: Yup.string().trim().optional().nullable(),
  installDate: Yup.date().optional().nullable(),
  tstatType: Yup.string().trim().optional().nullable(),
  remark: Yup.string().trim().optional().nullable(),
  applicationId: Yup.string().trim().optional().nullable().test('is-uuid', 'ApplicationId must be a valid UUID', isValidUUID),
  groupID: Yup.string().trim().optional().nullable(),
  countryCode: Yup.string().trim().optional().nullable(),
  enableDemandManagement: Yup.boolean().optional().nullable(),
  outsideTemp1: demandField('Outside Temperature'),
  targetPercentage1: demandField('Target Temperature'),
  outsideTemp2: demandField('Outside Temperature'),
  targetPercentage2: demandField('Target Temperature'),
  outsideTemp3: demandField('Outside Temperature'),
  targetPercentage3: demandField('Target Temperature'),
  outsideTemp4: demandField('Outside Temperature'),
  targetPercentage4: demandField('Target Temperature'),
  outsideTemp5: demandField('Outside Temperature'),
  targetPercentage5: demandField('Target Temperature'),
  outsideTemp6: demandField('Outside Temperature'),
  targetPercentage6: demandField('Target Temperature'),
  dlcType: Yup.string().required('DLC Type is required')
});
