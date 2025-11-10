import { useEffect, useState } from 'react';

// MATERIAL - UI
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import Autocomplete from '@mui/material/Autocomplete';
import ListItemText from '@mui/material/ListItemText';
import DialogContent from '@mui/material/DialogContent';
import OutlinedInput from '@mui/material/OutlinedInput';
import DialogActions from '@mui/material/DialogActions';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';
import { Country, State, City } from 'country-state-city';
import codes from 'country-calling-code';

// ASSETS
import { Trash } from 'iconsax-react';

// TYPES
import { Site, OptionType, DemandManagementParams } from 'types/site';
import FormHelperText from '@mui/material/FormHelperText/FormHelperText';
import { DLC_TYPE, DropDownProps, FormActions } from 'types/common';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import AlertCustomerDelete from '../../../components/AlertDeleteModal';
import { useCreateSite, useDeleteSite, useEditSite } from 'hooks/site/site';
import { findItem } from 'utils/itemFinder';
import { capitalizeFirstLetter, trimAllStringFields } from 'utils/formatter';
import { SiteSchema } from './site-form-validation';
import { Customer } from 'types/customer';
import LoadingButton from 'components/@extended/LoadingButton';
import { StyledGridOverlay } from '@components/third-party';
import { CircularProgress, InputAdornment, Switch } from '@mui/material';
import { useAuthStore } from 'store/auth';
import { useCustomerStore } from 'store/customer';
import { TIMEZONES } from 'types/time-zone';
import CrossIcon from '@public/assets/icons/cross';

const typeOptions: DropDownProps[] = [
  { value: 1, label: 'DIRECT' },
  { value: 2, label: 'INTERNAL' },
  { value: 3, label: 'EMME' },
  { value: 4, label: 'RESELLER' }
];

const installTypeOptions: DropDownProps[] = [
  { value: 1, label: 'RETRO' },
  { value: 2, label: 'NEW' }
];

const tstatTypeOptions: DropDownProps[] = [
  { value: 1, label: 'CENTRALIZED' },
  { value: 2, label: 'DISTRIBUTED' }
];

const currentStateOptions: DropDownProps[] = [
  { value: 1, label: 'START' },
  { value: 2, label: 'PENDING' },
  { value: 3, label: 'PROVISION' },
  { value: 4, label: 'INSTALLED' },
  { value: 5, label: 'INSTALLED_NU' },
  { value: 6, label: 'INSTALLED_NS' },
  { value: 7, label: 'DELETED' }
];

const DLCTypeOptions: DropDownProps[] = [
  { value: 1, label: DLC_TYPE.DLC1 },
  { value: 2, label: DLC_TYPE.DLC2 },
  { value: 3, label: DLC_TYPE.DLC3 }
];

const demandLimits = [
  { temp: 95, percent: 0 },
  { temp: 90, percent: 90 },
  { temp: 80, percent: 80 },
  { temp: 70, percent: 70 },
  { temp: 65, percent: 65 },
  { temp: 64, percent: 60 }
];

const countries: OptionType[] = Country.getAllCountries().map((country) => ({
  value: country.isoCode,
  displayValue: country.name
}));

const SiteForm = ({ site, action, closeModal }: { site?: Site | null; action: FormActions; closeModal: (value: boolean) => void }) => {
  const { user } = useAuthStore.getState();
  const { customers } = useCustomerStore.getState();
  const [loading, setLoading] = useState<boolean>(true);
  const [groupId, setGroupId] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('');
  const [rawContactNumber, setRawContactNumber] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<OptionType | null>(null);
  const [selectedState, setSelectedState] = useState<OptionType | null>(null);
  const [states, setStates] = useState<OptionType[]>([]);
  const [selectedCity, setSelectedCity] = useState<OptionType | null>(null);
  const [cities, setCities] = useState<OptionType[]>([]);
  const [selectedTimeZone, setSelectedTimeZone] = useState<any | null>(null);
  const [codeISO, setCodeISO] = useState<string>('');

  const getYearCode = (year: number): string => year.toString().slice(-2);

  const getMonthCode = (month: number): string => {
    const monthCodes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
    return monthCodes[month - 1];
  };

  useEffect(() => {
    if (action === FormActions.EDIT && site) {
      const countryOption = countries.find((country) => country.displayValue === site.country);
      setSelectedCountry(countryOption || null);
      setCodeISO(countryOption?.value as string);
      if (countryOption) {
        const code = getCountryCallingCodeByIso(countryOption.value);

        setCountryCode(code || '');

        if (countryOption.value === site.state && countryOption.value === site.city) {
          setSelectedState({ value: countryOption.value, displayValue: countryOption.value });
          setSelectedCity({ value: countryOption.value, displayValue: countryOption.value });
          setStates([{ value: countryOption.value, displayValue: countryOption.value }]);
        } else {
          const statesData = State.getStatesOfCountry(countryOption.value).map((state) => ({
            value: state.isoCode,
            displayValue: `${state.name} - ${state.isoCode}`
          }));
          setStates(statesData);

          const stateOption = statesData.find((state) => state.displayValue === site.state);
          setSelectedState(stateOption || null);

          if (stateOption) {
            const citiesData = City.getCitiesOfState(countryOption.value, stateOption.value).map((city) => ({
              value: city.name,
              displayValue: city.name
            }));
            setCities(citiesData);

            const cityOption = citiesData.find((city) => city.displayValue === site.city);
            setSelectedCity(cityOption || null);
          }
        }
      }

      if (TIMEZONES && site.serverTimezone) {
        setSelectedTimeZone({ value: site.serverTimezone, displayValue: site.serverTimezone });
      }

      const customer = customers?.find((customer: Customer) => customer?.id === site.organizationId);
      setGroupId(customer?.groupId);

      if (site.contactNumber) {
        const contactParts = site.contactNumber.split('-');
        const savedRawNumber = contactParts.pop();

        setRawContactNumber(savedRawNumber || '');
        setFieldValue('contactNumber', savedRawNumber || '');
      } else {
        setRawContactNumber('');
      }
    } else if (action === FormActions.ADD) {
      const defaultCountryOption = countries.find((country) => country.value === 'US');
      setSelectedCountry(defaultCountryOption || null);
      setFieldValue('country', defaultCountryOption?.displayValue || '');

      if (defaultCountryOption) {
        const code = getCountryCallingCodeByIso(defaultCountryOption.value);
        setCountryCode(code || '');

        const statesData = State.getStatesOfCountry(defaultCountryOption.value).map((state) => ({
          value: state.isoCode,
          displayValue: `${state.name} - ${state.isoCode}`
        }));
        setStates(statesData);
      }

      if (TIMEZONES) {
        const defaultTz = TIMEZONES.find((tz: any) => tz.name === 'America/New_York');
        if (defaultTz) {
          setSelectedTimeZone({ value: defaultTz, displayValue: defaultTz });
          setFieldValue('serverTimezone', defaultTz);
        }
      }
    }
  }, [action, site]);

  const extractStateCode = (stateValue: string) => {
    const match = stateValue.match(/\d+/);
    return match ? match[0] : stateValue;
  };

  const generateSiteId = (groupId: string, country: string, state: string, productType: string, installDate: Date) => {
    const yearCode = getYearCode(installDate.getFullYear());
    const monthCode = getMonthCode(installDate.getMonth() + 1);

    const siteId = `${country}${state}${groupId}${yearCode}${monthCode}${productType}`;

    return siteId;
  };

  const getCountryCallingCodeByIso = (isoCode: string): string | null => {
    const country = codes.find((code) => code.isoCode2 === isoCode.toUpperCase() || code.isoCode3 === isoCode.toUpperCase());
    return country ? country.countryCodes[0] : null;
  };
  useEffect(() => {
    setLoading(false);
  }, []);

  const getInitialValues = (site: Site) => {
    let newSite: Site & DemandManagementParams = {
      id: '',
      siteIdentifier: '',
      address1: '',
      address2: '',
      location: '',
      hostName: '',
      nickName: '',
      organizationId: '',
      contactNumber: '',
      email: '',
      currentState: '',
      type: '',
      country: '',
      state: '',
      city: '',
      clubNumber: '',
      externalIp: '',
      portNumber: '',
      installType: '',
      tstatType: '',
      dlcType: null,
      zipCode: '',
      remarks: '',
      installDate: null,
      applicationId: '',
      serverTimezone: '',
      outsideTemp1: demandLimits[0].temp,
      targetPercentage1: demandLimits[0].percent,
      outsideTemp2: demandLimits[1].temp,
      targetPercentage2: demandLimits[1].percent,
      outsideTemp3: demandLimits[2].temp,
      targetPercentage3: demandLimits[2].percent,
      outsideTemp4: demandLimits[3].temp,
      targetPercentage4: demandLimits[3].percent,
      outsideTemp5: demandLimits[4].temp,
      targetPercentage5: demandLimits[4].percent,
      outsideTemp6: demandLimits[5].temp,
      targetPercentage6: demandLimits[5].percent,
      enableDemandManagement: false,
      codeISO: 'US'
    };
    if (action === FormActions.EDIT && site) {
      const { type, currentState, installType, tstatType, isDlc2, organizationId } = site;
      const customer = customers?.find((customer: Customer) => customer?.id === organizationId);

      newSite = {
        id: site?.id,
        siteIdentifier: site?.siteIdentifier,
        hostName: site.hostName,
        nickName: site?.nickName || '',
        organizationId: customer?.id as string,
        contactNumber: site.contactNumber,
        email: site.email,
        location: site.location,
        address1: site?.address1 || '',
        address2: site?.address2 || '',
        country: site?.country || '',
        state: site?.state || '',
        city: site?.city || '',
        clubNumber: site.clubNumber,
        externalIp: site.externalIp,
        portNumber: site.portNumber,
        installDate: site?.installDate ? new Date(site?.installDate as Date) : null,
        zipCode: site.zipCode,
        type: type ? findItem(typeOptions, type) : undefined,
        currentState: currentState ? findItem(currentStateOptions, currentState) : undefined,
        installType: installType ? findItem(installTypeOptions, installType) : undefined,
        tstatType: tstatType ? findItem(tstatTypeOptions, tstatType) : undefined,
        isDlc2: isDlc2 === true ? 'Yes' : 'No',
        remarks: site.remarks,
        applicationId: site.applicationId,
        serverTimezone: site?.serverTimezone,
        dlcType: site?.dlcType,
        enableDemandManagement: site?.dlc3GlobalSettings?.global_setting?.demand_management_status,
        outsideTemp1: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[0]?.outside_temp ?? demandLimits[0].temp,
        targetPercentage1: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[0]?.percent ?? demandLimits[0].percent,
        outsideTemp2: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[1]?.outside_temp ?? demandLimits[1].temp,
        targetPercentage2: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[1]?.percent ?? demandLimits[1].percent,
        outsideTemp3: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[2]?.outside_temp ?? demandLimits[2].temp,
        targetPercentage3: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[2]?.percent ?? demandLimits[2].percent,
        outsideTemp4: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[3]?.outside_temp ?? demandLimits[3].temp,
        targetPercentage4: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[3]?.percent ?? demandLimits[3].percent,
        outsideTemp5: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[4]?.outside_temp ?? demandLimits[4].temp,
        targetPercentage5: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[4]?.percent ?? demandLimits[4].percent,
        outsideTemp6: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[5]?.outside_temp ?? demandLimits[5].temp,
        targetPercentage6: site?.dlc3GlobalSettings?.global_setting?.demand_management_settings?.[5]?.percent ?? demandLimits[5].percent,
        codeISO: codeISO,
        siteStatus: site?.siteStatus
      };
    }
    return newSite;
  };

  const createSite = useCreateSite();
  const editSite = useEditSite();
  const deleteSite = useDeleteSite();

  const getOrganizations = () => {
    if (user?.organization?.masterOrganization && Array.isArray(customers)) {
      const customerList = customers?.map((data: Customer) => {
        return {
          id: data.id,
          label: `${data.name + '-' + data.groupId}`,
          groupId: data.groupId
        };
      });

      customerList.sort((a, b) => a.label.localeCompare(b.label));
      return customerList;
    }
    return [];
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
  };

  const handleDelete = async () => {
    deleteSite.mutateAsync(site?.id as string).then(() => {
      setOpenAlert(false);
      closeModal(false);
    });
  };

  const formik = useFormik({
    initialValues: getInitialValues(site!),
    validationSchema: SiteSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const {
        type,
        installType,
        tstatType,
        currentState,
        organizationId,
        email,
        applicationId,
        siteIdentifier,
        address1,
        address2,
        country,
        state,
        city,
        hostName,
        dlcType,
        enableDemandManagement,
        outsideTemp1,
        targetPercentage1,
        outsideTemp2,
        targetPercentage2,
        outsideTemp3,
        targetPercentage3,
        outsideTemp4,
        targetPercentage4,
        outsideTemp5,
        targetPercentage5,
        outsideTemp6,
        targetPercentage6,
        siteStatus,
        ...rest
      } = values;
      let generatedSiteId = '';

      if (action === FormActions.ADD) {
        generatedSiteId = generateSiteId(
          groupId,
          selectedCountry?.value ?? '',
          extractStateCode(selectedState?.value ?? ''),
          values.isDlc2 === 'No' ? 'A' : 'B',
          new Date()
        );
      } else if (action === FormActions.EDIT && siteIdentifier) {
        const numericPart = siteIdentifier.slice(-7);
        const date = new Date(site!.createdAt ?? '');
        generatedSiteId =
          `${generateSiteId(
            groupId,
            selectedCountry?.value ?? '',
            extractStateCode(selectedState?.value ?? ''),
            values.isDlc2 === 'No' ? 'A' : 'B',
            new Date(date)
          )}` + `${numericPart}`;
      }

      let customer;

      if (Array.isArray(customers) && customers?.length > 0) {
        customer = customers?.find((customer: Customer) => customer.id === organizationId);
      }

      const demandTemps = enableDemandManagement
        ? [
            { temp: outsideTemp1, percent: targetPercentage1 },
            { temp: outsideTemp2, percent: targetPercentage2 },
            { temp: outsideTemp3, percent: targetPercentage3 },
            { temp: outsideTemp4, percent: targetPercentage4 },
            { temp: outsideTemp5, percent: targetPercentage5 },
            { temp: outsideTemp6, percent: targetPercentage6 }
          ]
        : demandLimits.map(({ temp, percent }) => ({ temp, percent }));
      const formData: Site = {
        hostName: action === FormActions.EDIT && site?.hostName !== site?.siteIdentifier ? hostName : generatedSiteId,
        siteIdentifier: generatedSiteId,
        isDlc2: dlcType === DLC_TYPE.DLC2 ? 'Yes' : 'No',
        address1: address1,
        address2: address2,
        country: country,
        state: state,
        city: city,
        contactNumber: `+${countryCode}-${rawContactNumber}`,
        type: type ? findItem(typeOptions, type) : undefined,
        installType: installType ? findItem(installTypeOptions, installType) : undefined,
        tstatType: tstatType ? findItem(tstatTypeOptions, tstatType) : undefined,
        currentState: currentState ? findItem(currentStateOptions, currentState) : undefined,
        organizationId: !user?.organization?.masterOrganization ? (user?.organization?.id as string) : (customer?.id as string),
        email: email ? email : null,
        applicationId: !_.isEmpty(applicationId) ? applicationId : null,
        serverTimezone: selectedTimeZone?.value || '',
        dlcType,
        dlc3GlobalSiteSettings: {
          demand_management_status: dlcType === DLC_TYPE.DLC3 ? enableDemandManagement : false,
          demand_management_settings: demandTemps.map(({ temp, percent }) => ({
            outside_temp: temp,
            percent,
            temp_value: temp
          }))
        },
        siteStatus: siteStatus,
        ...rest
      };

      const trimmedData = trimAllStringFields(formData);

      try {
        delete trimmedData.codeISO;
        setSubmitting(true);
        if (action === FormActions.ADD) {
          delete trimmedData.id;

          await createSite.mutateAsync(trimmedData);
        } else {
          await editSite.mutateAsync({ id: values.id as string, payload: trimmedData });
        }
        closeModal(false);
      } catch (error) {
        console.error('Error while submitting form:', error);
      } finally {
        setSubmitting(false);
      }
    }
  });

  const { values, errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue, validateField } = formik;

  if (loading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  const handleCountryChange = async (event: React.SyntheticEvent, newValue: OptionType | null) => {
    if (newValue?.value) {
      const code = getCountryCallingCodeByIso(newValue.value);
      setCountryCode(code || '');
    }
    setSelectedCountry(newValue);

    if (newValue) {
      const countryIsoCode = newValue.value;
      setFieldValue('codeISO', countryIsoCode);

      //states
      const statesData: OptionType[] = State.getStatesOfCountry(countryIsoCode).map((state) => ({
        value: state.isoCode,
        displayValue: `${state.name} - ${state.isoCode}`
      }));

      if (statesData.length > 0) {
        setStates(statesData);
        setSelectedState(null);
        setFieldValue('state', '');
        setCities([]);
        setSelectedCity(null);
      } else {
        // set country code to state
        setSelectedState({ value: countryIsoCode, displayValue: countryIsoCode });
        setFieldValue('state', countryIsoCode);
        validateField('state');

        // set country code to city
        setSelectedCity({ value: countryIsoCode, displayValue: countryIsoCode });
        setFieldValue('city', countryIsoCode);
        validateField('city');
      }

      await setFieldValue('country', newValue.displayValue);
      await validateField('country');
    } else {
      setStates([]);
      setSelectedState(null);
      setCities([]);
      setSelectedCity(null);
      setFieldValue('country', '');
      validateField('country');
    }

    setRawContactNumber('');
    setFieldValue('contactNumber', '');
    validateField('contactNumber');
    validateField('city');
  };

  const handleCityChange = (event: React.SyntheticEvent, newValue: OptionType | null) => {
    setSelectedCity(newValue);
    setFieldValue('city', newValue?.displayValue || '');
    validateField('city');
  };

  const handleStateChange = (event: React.SyntheticEvent, newValue: OptionType | null) => {
    setSelectedState(newValue);
    setFieldValue('state', newValue?.displayValue || '');
    validateField('state');

    if (newValue && selectedCountry) {
      const countryCode = selectedCountry.value;
      const stateCode = newValue.value;
      const citiesData: OptionType[] = City.getCitiesOfState(countryCode, stateCode).map((city) => ({
        value: city.name,
        displayValue: city.name
      }));

      if (citiesData.length > 0) {
        setCities(citiesData);
        setSelectedCity(null);
      } else {
        setSelectedCity({ value: selectedCountry.value, displayValue: selectedCountry.value });
        setFieldValue('city', selectedCountry.value);
        validateField('city');
      }
    } else {
      setCities([]);
      setSelectedCity(null);
    }
  };

  const timeZoneOptions: OptionType[] = (TIMEZONES || []).map((tz: any) => ({
    value: tz.name || tz,
    displayValue: tz.name || tz
  }));

  const handleTimeZoneChange = (_event: React.SyntheticEvent, newValue: OptionType | null) => {
    setSelectedTimeZone(newValue);
    setFieldValue('serverTimezone', newValue?.value || '');
  };

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Site' : 'Create Site'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item md={10} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  {/* {action === FormActions.EDIT && site && site?.hostName !== site?.siteIdentifier && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="host-name">Host Name*</InputLabel>
                        <TextField
                          fullWidth
                          id="host-name"
                          placeholder="Enter Host Name"
                          {...getFieldProps('hostName')}
                          error={Boolean(touched.hostName && errors.hostName)}
                          helperText={touched.hostName && errors.hostName}
                        />
                      </Stack>
                    </Grid>
                  )} */}
                  {action === FormActions.EDIT && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="siteId">Site Id</InputLabel>
                        <TextField fullWidth id="siteId" placeholder="siteId" disabled={true} {...getFieldProps('siteIdentifier')} />
                      </Stack>
                    </Grid>
                  )}
                  {user?.organization?.masterOrganization && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="customer">Organization*</InputLabel>
                        <Autocomplete
                          fullWidth
                          id="customer"
                          options={getOrganizations()}
                          value={getOrganizations().find((option) => option.id === values.organizationId) || null}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              p: 0.8
                            },
                            '& .MuiAutocomplete-tag': {
                              bgcolor: 'primary.lighter',
                              border: '1px solid',
                              borderColor: 'primary.light',
                              '& .MuiSvgIcon-root': {
                                color: 'primary.main',
                                '&:hover': {
                                  color: 'primary.dark'
                                }
                              }
                            }
                          }}
                          onChange={(event, newValue) => {
                            setGroupId(newValue?.groupId || '');
                            setFieldValue('organizationId', newValue?.id || '');
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              error={Boolean(touched.organizationId && errors.organizationId)}
                              helperText={touched.organizationId && errors.organizationId}
                              placeholder="Select Organization"
                            />
                          )}
                        />
                      </Stack>
                    </Grid>
                  )}
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="port-number">Port Number*</InputLabel>
                      <TextField
                        fullWidth
                        id="port-number"
                        placeholder="Enter Port Number"
                        {...getFieldProps('portNumber')}
                        error={Boolean(touched.portNumber && errors.portNumber)}
                        helperText={touched.portNumber && errors.portNumber}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="dlcType">DLC Type*</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="dlcType"
                          {...getFieldProps('dlcType')}
                          input={<OutlinedInput error={Boolean(touched.dlcType && errors.dlcType)} id="dlcType" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('dlcType', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select DLC Type</Typography>;
                            }

                            const selectedType = DLCTypeOptions.filter((item) => item.label === selected);
                            return <Typography>{selectedType?.length > 0 ? selectedType[0].label : undefined}</Typography>;
                          }}
                        >
                          {DLCTypeOptions.map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={column.label} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.dlcType && errors.dlcType && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.dlcType}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="nickName">Nickname*</InputLabel>
                      <TextField
                        fullWidth
                        id="nickName"
                        multiline
                        placeholder="Nickname"
                        {...getFieldProps('nickName')}
                        error={Boolean(touched.nickName && errors.nickName)}
                        helperText={touched.nickName && errors.nickName}
                      />
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="remarks">Remark</InputLabel>
                      <TextField
                        fullWidth
                        id="remark"
                        multiline
                        placeholder="Add Remarks"
                        minRows={4}
                        maxRows={10}
                        {...getFieldProps('remarks')}
                        error={Boolean(touched.remarks && errors.remarks)}
                        helperText={touched.remarks && errors.remarks}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="address1">Address Line 1*</InputLabel>
                      <TextField
                        fullWidth
                        id="address1"
                        multiline
                        placeholder="Street Address, Company Name"
                        {...getFieldProps('address1')}
                        error={Boolean(touched.address1 && errors.address1)}
                        helperText={touched.address1 && errors.address1}
                      />
                    </Stack>
                  </Grid>{' '}
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="address2">Address Line 2</InputLabel>
                      <TextField
                        fullWidth
                        id="address2"
                        multiline
                        placeholder="Apartment, Suite, Unit, Building, Floor"
                        {...getFieldProps('address2')}
                        error={Boolean(touched.address2 && errors.address2)}
                        helperText={touched.address2 && errors.address2}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="country">Country*</InputLabel>
                      <Autocomplete
                        fullWidth
                        id="country"
                        options={countries}
                        getOptionLabel={(option) => option.displayValue}
                        isOptionEqualToValue={(option, value) => option?.value === value?.value}
                        value={selectedCountry}
                        onChange={handleCountryChange}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            p: 0.8
                          },
                          '& .MuiAutocomplete-tag': {
                            bgcolor: 'primary.lighter',
                            border: '1px solid',
                            borderColor: 'primary.light',
                            '& .MuiSvgIcon-root': {
                              color: 'primary.main',
                              '&:hover': {
                                color: 'primary.dark'
                              }
                            }
                          }
                        }}
                        renderInput={(params) => <TextField {...params} placeholder="Select Country" />}
                      />
                      {touched.country && errors.country && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.country}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="state">State*</InputLabel>
                      <Autocomplete
                        fullWidth
                        disabled={selectedState?.value === selectedCountry?.value}
                        id="state"
                        options={states}
                        getOptionLabel={(option) => option.displayValue}
                        isOptionEqualToValue={(option, value) => option?.value === value?.value}
                        value={selectedState}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            p: 0.8
                          },
                          '& .MuiAutocomplete-tag': {
                            bgcolor: 'primary.lighter',
                            border: '1px solid',
                            borderColor: 'primary.light',
                            '& .MuiSvgIcon-root': {
                              color: 'primary.main',
                              '&:hover': {
                                color: 'primary.dark'
                              }
                            }
                          }
                        }}
                        onChange={handleStateChange}
                        renderInput={(params) => <TextField {...params} placeholder="Select State" />}
                      />
                      {touched.state && errors.state && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.state}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="city">City*</InputLabel>
                      <Autocomplete
                        fullWidth
                        disabled={selectedCity?.value === selectedCountry?.value}
                        id="city"
                        options={cities}
                        value={selectedCity}
                        getOptionLabel={(option) => option.displayValue}
                        isOptionEqualToValue={(option, value) => option?.value === value?.value}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            p: 0.8
                          },
                          '& .MuiAutocomplete-tag': {
                            bgcolor: 'primary.lighter',
                            border: '1px solid',
                            borderColor: 'primary.light',
                            '& .MuiSvgIcon-root': {
                              color: 'primary.main',
                              '&:hover': {
                                color: 'primary.dark'
                              }
                            }
                          }
                        }}
                        onChange={handleCityChange}
                        renderInput={(params) => <TextField {...params} placeholder="Select City" />}
                      />
                      {touched.city && errors.city && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.city}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="zipCode">Zipcode*</InputLabel>
                      <TextField
                        fullWidth
                        id="zipCode"
                        placeholder="Enter Zipcode"
                        {...getFieldProps('zipCode')}
                        error={Boolean(touched.zipCode && errors.zipCode)}
                        helperText={touched.zipCode && errors.zipCode}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="email">Email</InputLabel>
                      <TextField
                        fullWidth
                        id="email"
                        placeholder="Enter Email"
                        type="email"
                        {...getFieldProps('email')}
                        error={Boolean(touched.email && errors.email)}
                        helperText={touched.email && errors.email}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="number">Contact Number*</InputLabel>
                      <TextField
                        fullWidth
                        id="number"
                        placeholder="Enter Contact Number"
                        value={rawContactNumber}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Typography color="primary">{`+${countryCode}`}</Typography>
                            </InputAdornment>
                          )
                        }}
                        error={Boolean(touched.contactNumber && errors.contactNumber)}
                        helperText={touched.contactNumber && errors.contactNumber}
                        onChange={(e) => {
                          const value = e.target.value;

                          if (!value.startsWith('0') && !/^[A-Za-z]/.test(value)) {
                            setRawContactNumber(value);
                            setFieldValue('contactNumber', value);
                          }
                        }}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="type">Type</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="type"
                          {...getFieldProps('type')}
                          input={<OutlinedInput error={Boolean(touched.type && errors.type)} id="type" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('type', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Type</Typography>;
                            }

                            const selectedType = typeOptions.filter((item) => item.label === selected);
                            return (
                              <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined} </Typography>
                            );
                          }}
                          endAdornment={
                            values.type && (
                              <InputAdornment sx={{ marginRight: '10px' }} position="end">
                                <IconButton
                                  onClick={() => {
                                    setFieldValue('type', '');
                                  }}
                                >
                                  <CrossIcon width={10} height={10} />
                                </IconButton>
                              </InputAdornment>
                            )
                          }
                        >
                          {typeOptions.map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.type && errors.type && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.type}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="appId">Application Id</InputLabel>
                      <TextField
                        fullWidth
                        id="appId"
                        placeholder="Enter Application Id"
                        {...getFieldProps('applicationId')}
                        error={Boolean(touched.applicationId && errors.applicationId)}
                        helperText={touched.applicationId && errors.applicationId}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="currentState">Current State</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="currentState"
                          {...getFieldProps('currentState')}
                          input={<OutlinedInput error={Boolean(touched.currentState && errors.currentState)} id="currentState" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('currentState', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Current State</Typography>;
                            }

                            const selectedState = currentStateOptions.filter((item) => item.label === selected);
                            return (
                              <Typography>
                                {selectedState.length > 0 ? capitalizeFirstLetter(selectedState[0].label) : undefined}
                              </Typography>
                            );
                          }}
                          endAdornment={
                            values.currentState && (
                              <InputAdornment sx={{ marginRight: '10px' }} position="end">
                                <IconButton
                                  onClick={() => {
                                    setFieldValue('currentState', '');
                                  }}
                                >
                                  <CrossIcon width={10} height={10} />
                                </IconButton>
                              </InputAdornment>
                            )
                          }
                        >
                          {currentStateOptions.map((column: DropDownProps) => (
                            <MenuItem key={column.label} value={column.label}>
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.currentState && errors.currentState && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.currentState}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="installType">Install Type</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="installType"
                          {...getFieldProps('installType')}
                          input={<OutlinedInput error={Boolean(touched.installType && errors.installType)} id="installType" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('installType', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Install Type</Typography>;
                            }

                            const selectedType = installTypeOptions.filter((item) => item.label === selected);
                            return (
                              <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}</Typography>
                            );
                          }}
                          endAdornment={
                            values.installType && (
                              <InputAdornment sx={{ marginRight: '10px' }} position="end">
                                <IconButton
                                  onClick={() => {
                                    setFieldValue('installType', '');
                                  }}
                                >
                                  <CrossIcon width={10} height={10} />
                                </IconButton>
                              </InputAdornment>
                            )
                          }
                        >
                          {installTypeOptions.map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.installType && errors.installType && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.installType}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="club-number">Club Number</InputLabel>
                      <TextField
                        fullWidth
                        id="club-number"
                        placeholder="Enter Club Number"
                        {...getFieldProps('clubNumber')}
                        error={Boolean(touched.clubNumber && errors.clubNumber)}
                        helperText={touched.clubNumber && errors.clubNumber}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="external-ip">External IP</InputLabel>
                      <TextField
                        fullWidth
                        id="external-ip"
                        placeholder="Enter External IP"
                        {...getFieldProps('externalIp')}
                        error={Boolean(touched.externalIp && errors.externalIp)}
                        helperText={touched.externalIp && errors.externalIp}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="install-date">Install Date</InputLabel>
                      <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <DatePicker
                          {...getFieldProps('installDate')}
                          format="MM/dd/yyyy"
                          onChange={(newValue: Date | null) => {
                            setFieldValue('installDate', newValue);
                          }}
                          slotProps={{
                            textField: {
                              placeholder: 'Select Date',
                              error: Boolean(touched.installDate && errors.installDate),
                              helperText: touched.installDate && errors.installDate
                            }
                          }}
                        />
                      </LocalizationProvider>
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="tstatType">Tstat Type</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="tstatType"
                          {...getFieldProps('tstatType')}
                          input={<OutlinedInput error={Boolean(touched.tstatType && errors.tstatType)} id="tstatType" />}
                          inputProps={{}}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('tstatType', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Tstat Type</Typography>;
                            }

                            const selectedType = tstatTypeOptions.filter((item) => item.label === selected);
                            return (
                              <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}</Typography>
                            );
                          }}
                          endAdornment={
                            values.tstatType && (
                              <InputAdornment sx={{ marginRight: '10px' }} position="end">
                                <IconButton
                                  onClick={() => {
                                    setFieldValue('tstatType', '');
                                  }}
                                >
                                  <CrossIcon width={10} height={10} />
                                </IconButton>
                              </InputAdornment>
                            )
                          }
                        >
                          {tstatTypeOptions.map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              {<ListItemText primary={capitalizeFirstLetter(column.label)} />}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.tstatType && errors.tstatType && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.tstatType}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="serverTimezone">Time Zone*</InputLabel>
                      <Autocomplete
                        fullWidth
                        id="serverTimezone"
                        options={timeZoneOptions}
                        getOptionLabel={(option) => option.displayValue}
                        isOptionEqualToValue={(option, value) => option.value === value.value}
                        value={selectedTimeZone}
                        onChange={handleTimeZoneChange}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Select Time Zone"
                            error={Boolean(touched.serverTimezone && errors.serverTimezone)}
                            helperText={touched.serverTimezone && errors.serverTimezone}
                          />
                        )}
                      />
                    </Stack>
                  </Grid>
                  {action == FormActions.EDIT && (
                    <Grid item xs={6} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 2 }}>
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Typography color="white" variant="h6">
                          Decommission (Deactivate) Site
                        </Typography>
                        <Switch
                          color="error"
                          checked={formik.values.siteStatus === 4}
                          onChange={() => {
                            formik.setFieldValue('siteStatus', formik.values.siteStatus === 4 ? 1 : 4);
                          }}
                        />
                      </Stack>
                    </Grid>
                  )}
                </Grid>
                {formik.values.dlcType === DLC_TYPE.DLC3 && (
                  <>
                    <Divider sx={{ mt: 3 }} />
                    <Grid item xs={12} container spacing={3}>
                      <Grid item xs={6} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Stack direction="row" alignItems="center">
                          <Typography color="white" variant="h6">
                            Demand Management
                          </Typography>
                          <Switch
                            checked={formik.values.enableDemandManagement}
                            onChange={() => {
                              formik.setFieldValue('enableDemandManagement', !formik.values.enableDemandManagement);
                            }}
                          />
                        </Stack>
                      </Grid>
                    </Grid>
                  </>
                )}

                {formik.values.enableDemandManagement && formik.values.dlcType === DLC_TYPE.DLC3 && (
                  <Grid container spacing={3} sx={{ mt: 0.25 }}>
                    <Grid item sm={6} xs={12}>
                      <Typography color="white">Outside Temperature</Typography>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Typography color="white">Target Temperature</Typography>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="outsideTemp1"
                          {...getFieldProps('outsideTemp1')}
                          error={Boolean(touched.outsideTemp1 && errors.outsideTemp1)}
                          helperText={touched.outsideTemp1 && errors.outsideTemp1}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="targetPercentage1"
                          {...getFieldProps('targetPercentage1')}
                          error={Boolean(touched.targetPercentage1 && errors.targetPercentage1)}
                          helperText={touched.targetPercentage1 && errors.targetPercentage1}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="outsideTemp2"
                          {...getFieldProps('outsideTemp2')}
                          error={Boolean(touched.outsideTemp2 && errors.outsideTemp2)}
                          helperText={touched.outsideTemp2 && errors.outsideTemp2}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="targetPercentage2"
                          {...getFieldProps('targetPercentage2')}
                          error={Boolean(touched.targetPercentage2 && errors.targetPercentage2)}
                          helperText={touched.targetPercentage2 && errors.targetPercentage2}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="outsideTemp3"
                          {...getFieldProps('outsideTemp3')}
                          error={Boolean(touched.outsideTemp3 && errors.outsideTemp3)}
                          helperText={touched.outsideTemp3 && errors.outsideTemp3}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="targetPercentage3"
                          {...getFieldProps('targetPercentage3')}
                          error={Boolean(touched.targetPercentage3 && errors.targetPercentage3)}
                          helperText={touched.targetPercentage3 && errors.targetPercentage3}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="outsideTemp4"
                          {...getFieldProps('outsideTemp4')}
                          error={Boolean(touched.outsideTemp4 && errors.outsideTemp4)}
                          helperText={touched.outsideTemp4 && errors.outsideTemp4}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="targetPercentage4"
                          {...getFieldProps('targetPercentage4')}
                          error={Boolean(touched.targetPercentage4 && errors.targetPercentage4)}
                          helperText={touched.targetPercentage4 && errors.targetPercentage4}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="outsideTemp5"
                          {...getFieldProps('outsideTemp5')}
                          error={Boolean(touched.outsideTemp5 && errors.outsideTemp5)}
                          helperText={touched.outsideTemp5 && errors.outsideTemp5}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          fullWidth
                          type="number"
                          id="targetPercentage5"
                          {...getFieldProps('targetPercentage5')}
                          error={Boolean(touched.targetPercentage5 && errors.targetPercentage5)}
                          helperText={touched.targetPercentage5 && errors.targetPercentage5}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          type="number"
                          fullWidth
                          id="outsideTemp6"
                          {...getFieldProps('outsideTemp6')}
                          error={Boolean(touched.outsideTemp6 && errors.outsideTemp6)}
                          helperText={touched.outsideTemp6 && errors.outsideTemp6}
                        />
                      </Stack>
                    </Grid>
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <TextField
                          type="number"
                          fullWidth
                          id="targetPercentage6"
                          {...getFieldProps('targetPercentage6')}
                          error={Boolean(touched.targetPercentage6 && errors.targetPercentage6)}
                          helperText={touched.targetPercentage6 && errors.targetPercentage6}
                        />
                      </Stack>
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {action == 'Edit' && (
                  <Tooltip placement="top" title="Delete Site">
                    <IconButton color="error" onClick={() => setOpenAlert(true)} size="large">
                      <Trash variant="Bold" />
                    </IconButton>
                  </Tooltip>
                )}
              </Grid>
              <Grid item>
                <Stack alignItems="center" direction="row" spacing={2}>
                  <Button
                    color="error"
                    onClick={() => {
                      closeModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <LoadingButton
                    disabled={isSubmitting}
                    loading={action == FormActions.EDIT ? editSite.isPending : createSite.isPending}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {action == FormActions.EDIT ? 'Save' : 'Create'}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>

      {action == 'Edit' && site && (
        <AlertCustomerDelete
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${site?.hostName}?`}
          open={openAlert}
          subText={'You cannot undo this action. All text and information associated with this site will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};

export default SiteForm;
