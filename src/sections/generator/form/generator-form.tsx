import { useState } from 'react';

import { Form, FormikProvider, useFormik } from 'formik';
import { AutoSuggestProps, DropDownProps, DLC_TYPE, FormActions } from 'types/common';
import { DeviceProfile } from 'types/device';
import { GeneratorSchema } from './generator-form-validations';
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
  IconButton,
  Tooltip,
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
import { Trash } from 'iconsax-react';
import AlertCustomerDelete from '../../../components/AlertDeleteModal';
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
import { AuxilaryDeviceParams, CreateAuxilaryDevice } from 'types/generator';
import {
  useCreateAuxilaryDevice,
  useDeleteAuxilaryDevice,
  useEditAuxilaryDevice,
  UseGetAuxilaryDeviceInfo
} from 'hooks/auxilary-devices/axilary-devices';

const GeneratorForm = ({
  deviceId,
  action,
  closeModal
}: {
  deviceId?: string | null;
  action: FormActions;
  closeModal: (value: boolean) => void;
}) => {
  const params = useParams();
  const { id } = params;

  const createAuxilaryDevice = useCreateAuxilaryDevice();
  const editAuxilaryDevice = useEditAuxilaryDevice();
  const deleteAuxilaryDevice = useDeleteAuxilaryDevice();

  const zoneParams: ZoneParams = {
    pageNumber: 1,
    perPage: 100, //NOTE: this will fetch the zone list upto 100 zones per page, reason for adding this is, we have used offset pagination for the get all zones api and dropdown is not supported lazy loading or infinite scolling. In future, please adjust the value based on the requirment
    hostName: id as string
  };

  const generatorParams: AuxilaryDeviceParams = {
    devEui: deviceId as string
  };

  const { isLoading: siteLoading, data: siteData } = useGetSiteByHostName(id as string);

  const { isFetching, data: device, isLoading: isDeviceLoading } = UseGetAuxilaryDeviceInfo(generatorParams);

  const { isLoading: loadingZones, data: zoneList } = useGetZone(zoneParams);

  const { isLoading: loadingDeviceProfiles, data: deviceProfileList } = useGetDeviceProfiles();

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
    return [
      { value: 'genrac', label: 'Generac' },
      { value: 'tstat7', label: 'Tstat-7' }
    ] as DropDownProps[];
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

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    closeModal(false);
  };

  const handleDelete = async () => {
    deleteAuxilaryDevice.mutateAsync({
      devEUI: deviceId as string
    });
  };

  const getInitialValues = () => {
    let newDevice: CreateAuxilaryDevice = {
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
    if (action === FormActions.EDIT && !_.isNil(device)) {
      // You can prepopulate tags if available
      const deviceProfileLabel = deviceProfileList?.find((profile: any) => profile.id === device.deviceProfileId)?.name || '';
      newDevice = {
        ...newDevice,
        name: device.name,
        zoneId: zoneList?.data?.find((zone: Zone) => zone.id === device.zoneId)?.name || '',
        type: device.type,
        deviceEUI: device.deviceEUI,
        unitNumber: device.unitNumber,
        deviceProfileId: deviceProfileLabel,
        organizationId: siteData?.organizationId,
        hostName: device.hostName,
        orgName: siteData?.organizationName
      };
    }
    return newDevice;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: GeneratorSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const zone = zoneList?.data?.find((zone: Zone) => zone.name === values.zoneId);

      const formData: CreateAuxilaryDevice & { dlcType?: DLC_TYPE } = {
        name: values?.name as string,
        deviceEUI: values.deviceEUI,
        type: values.type,
        deviceProfileId: values.deviceProfileId ? findItemId(getDeviceProfiles(), values.deviceProfileId) : undefined,
        tag: 'GENERATOR',
        unitNumber: values.unitNumber as number,
        organizationId: siteData?.organizationId as string,
        zoneId: zone?.id as string,
        hostName: id as string,
        orgName: siteData?.organizationName as string
      };

      if (action === FormActions.ADD) {
        createAuxilaryDevice.mutateAsync({ payload: formData }).then(() => {
          closeModal(false);
        });
      } else {
        delete formData.dlcType;

        editAuxilaryDevice.mutateAsync({ deviceEUI: deviceId as string, payload: formData }).then(() => {
          closeModal(false);
        });
      }
      setSubmitting(false);
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  if (loadingZones || isFetching || isDeviceLoading || loadingDeviceProfiles || siteLoading) {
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
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Generator' : 'Add Generator'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item md={10} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="unique-name">Generator Name*</InputLabel>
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
                      <InputLabel htmlFor="eui">Generator EUI*</InputLabel>
                      <TextField
                        fullWidth
                        disabled={action === FormActions.EDIT}
                        id="eui"
                        placeholder="Enter Generator EUI"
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
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {action == 'Edit' && (
                  <Tooltip placement="top" title="Delete Device">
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
                    disabled={isSubmitting || siteData?.dlcType !== DLC_TYPE.DLC3}
                    loading={action == FormActions.EDIT ? editAuxilaryDevice.isPending : createAuxilaryDevice.isPending}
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
      {action == 'Edit' && device && siteData?.hostName && (
        <AlertCustomerDelete
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${device.name as string}?`}
          open={openAlert}
          subText={'You cannot undo this action. All text and information associated with this device will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};
export default GeneratorForm;
