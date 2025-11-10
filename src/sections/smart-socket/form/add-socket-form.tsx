import { Form, FormikProvider, useFormik } from 'formik';
import { AutoSuggestProps, DropDownProps, DLC_TYPE, FormActions } from 'types/common';
import { DeviceProfile } from 'types/device';
import { AddSocketFormSchema } from './add-socket-form-validations';
import {
  Grid,
  Stack,
  Button,
  Divider,
  TextField,
  InputLabel,
  DialogTitle,
  Autocomplete,
  DialogContent,
  DialogActions,
  FormControl,
  Select,
  OutlinedInput,
  SelectChangeEvent,
  MenuItem,
  ListItemText,
  Box,
  CircularProgress
} from '@mui/material';
import LoadingButton from 'components/@extended/LoadingButton';
import { Typography } from '@mui/material';
import { FormHelperText } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';
import { useGetZone } from 'hooks/zone/zone';
import { Zone, ZoneParams } from 'types/zone';
import { findItemId } from 'utils/itemFinder';
import _ from 'lodash';
import { useParams } from 'next/navigation';
import { useGetDeviceProfiles } from 'hooks/lorawan/lorawan';
import { useGetSiteByHostName } from 'hooks/site/site';
import { CreateAuxilaryDevice } from 'types/generator';
import { useCreateAuxilaryDevice } from 'hooks/auxilary-devices/axilary-devices';
import { useTableFilters } from 'hooks/useTableFilters';
import { useGetSmartSocketTypes } from 'hooks/smart-socket/smart-socket';
import { SmartSocketType } from 'types/smart-socket';

const AddSocketForm = ({ action, closeModal }: { deviceId?: string | null; action: FormActions; closeModal: (value: boolean) => void }) => {
  const params = useParams();
  const { id } = params;
  const { filters } = useTableFilters('site-summary');
  const createAuxilaryDevice = useCreateAuxilaryDevice();

  const zoneParams: ZoneParams = {
    pageNumber: 1,
    perPage: 100,
    hostName: id as string
  };

  const { isLoading: siteLoading, data: siteData } = useGetSiteByHostName(id as string);

  const { isLoading: loadingZones, data: zoneList } = useGetZone(zoneParams);

  const { isLoading: loadingDeviceProfiles, data: deviceProfileList } = useGetDeviceProfiles();

  const { isLoading: loadingDeviceTypes, data: deviceTypesList } = useGetSmartSocketTypes();

  const getZones = () => {
    if (zoneList && zoneList?.data?.length > 0) {
      const zones = zoneList?.data?.map((data: Zone) => {
        return {
          id: data.id,
          label: data.name
        };
      });
      return zones as AutoSuggestProps[];
    }
    return [];
  };

  const getDeviceTypes = () => {
    if (deviceTypesList && deviceTypesList?.length > 0) {
      const deviceTypes = deviceTypesList.map((data: SmartSocketType) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return deviceTypes as DropDownProps[];
    }
    return [];
  };

  const getDeviceProfiles = () => {
    if (deviceProfileList && deviceProfileList?.length > 0) {
      const deviceProfiles = deviceProfileList?.map((data: DeviceProfile) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return deviceProfiles as DropDownProps[];
    }
    return [];
  };

  const getInitialValues = () => {
    const newDevice: CreateAuxilaryDevice = {
      name: '',
      zoneId: '',
      type: '',
      unitNumber: undefined,
      deviceEUI: '',
      deviceProfileId: '',
      tag: '',
      organizationId: '',
      hostName: '',
      orgName: ''
    };
    return newDevice;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: AddSocketFormSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const zone = zoneList?.data?.find((zone: Zone) => zone.name === values.zoneId);

      const formData: CreateAuxilaryDevice & { dlcType?: DLC_TYPE } = {
        name: values?.name as string,
        deviceEUI: values.deviceEUI,
        type: values.type,
        typeId: findItemId(getDeviceTypes(), values.type),
        deviceProfileId: values.deviceProfileId ? findItemId(getDeviceProfiles(), values.deviceProfileId) : undefined,
        tag: 'SMART SOCKET',
        unitNumber: values.unitNumber as number,
        organizationId: siteData?.organizationId as string,
        zoneId: zone?.id as string,
        hostName: id as string,
        orgName: filters.orgName as string
      };

      if (action === FormActions.ADD) {
        createAuxilaryDevice.mutateAsync({ payload: formData }).then(() => {
          closeModal(false);
        });
      }
      setSubmitting(false);
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  if (loadingZones || loadingDeviceProfiles || siteLoading || loadingDeviceTypes) {
    return (
      <Box sx={{ p: 5, height: '60vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Smart Socket' : 'Add Smart Socket'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3} justifyContent="center">
              <Grid item md={10} xs={12}>
                <Grid container spacing={3}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="unique-name">Smart Socket Name*</InputLabel>
                      <TextField
                        fullWidth
                        id="unique-name"
                        placeholder="Enter Name"
                        {...getFieldProps('name')}
                        error={Boolean(touched.name && errors.name)}
                        helperText={touched.name && errors.name}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="eui">Smart Socket EUI*</InputLabel>
                      <TextField
                        fullWidth
                        disabled={action === FormActions.EDIT}
                        id="eui"
                        placeholder="Enter Smart Socket EUI"
                        {...getFieldProps('deviceEUI')}
                        error={Boolean(touched.deviceEUI && errors.deviceEUI)}
                        helperText={touched.deviceEUI && errors.deviceEUI}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="deviceProfileId">Device Profile*</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          disabled={action === FormActions.EDIT}
                          displayEmpty
                          id="deviceProfileId"
                          {...getFieldProps('deviceProfileId')}
                          input={<OutlinedInput error={Boolean(touched.deviceProfileId && errors.deviceProfileId)} id="deviceProfileId" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('deviceProfileId', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Type</Typography>;
                            }

                            const selectedType = getDeviceProfiles().filter((item) => item.label === selected);
                            return <Typography>{selectedType.length > 0 ? selectedType[0].label.toUpperCase() : undefined} </Typography>;
                          }}
                        >
                          {getDeviceProfiles().map((column: DropDownProps) => {
                            return (
                              <MenuItem key={column.value} value={column.label}>
                                <ListItemText primary={column.label.toUpperCase()} />
                              </MenuItem>
                            );
                          })}
                        </Select>
                      </FormControl>
                      {touched.deviceProfileId && errors.deviceProfileId && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.deviceProfileId}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="unitNumber">Unit Number*</InputLabel>
                      <TextField
                        fullWidth
                        id="unitNumber"
                        placeholder="Enter Unit Number"
                        {...getFieldProps('unitNumber')}
                        error={Boolean(touched.unitNumber && errors.unitNumber)}
                        helperText={touched.unitNumber && errors.unitNumber}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="type">Device Type*</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="type"
                          {...getFieldProps('type')}
                          input={<OutlinedInput error={Boolean(touched.type && errors.type)} id="type" />}
                          onChange={(event: SelectChangeEvent<string>) => {
                            setFieldValue('type', event.target.value, true);
                          }}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Type</Typography>;
                            }

                            const selectedType = getDeviceTypes().filter((item) => item.label === selected);
                            return <Typography>{selectedType.length > 0 ? selectedType[0].label : undefined} </Typography>;
                          }}
                        >
                          {getDeviceTypes().map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={column.label} />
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
                      <InputLabel htmlFor="zone">Zone*</InputLabel>
                      <Autocomplete
                        fullWidth
                        id="zone"
                        options={getZones()}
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
                        {...getFieldProps('zoneId')}
                        onChange={(event, newValue) => {
                          setFieldValue('zoneId', newValue?.label);
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            {...getFieldProps('zoneId')}
                            error={Boolean(touched.zoneId && errors.zoneId)}
                            helperText={touched.zoneId && errors.zoneId}
                            placeholder="Select Zone"
                          />
                        )}
                      />
                    </Stack>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="right" container justifyContent="right">
              <Grid item>
                <Stack alignItems="right" direction="row" spacing={2}>
                  <Button
                    color="error"
                    onClick={() => {
                      closeModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <LoadingButton
                    disabled={isSubmitting || siteData?.dlcType !== DLC_TYPE.DLC3}
                    loading={createAuxilaryDevice.isPending}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {action == FormActions.EDIT ? 'Edit' : 'Add'}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
    </>
  );
};
export default AddSocketForm;
