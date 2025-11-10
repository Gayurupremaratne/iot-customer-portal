import { useEffect, useState } from 'react';

import { Form, FormikProvider, useFormik } from 'formik';
import {
  useCreateDevice,
  useDeleteDevice,
  useEditDevice,
  useGetDevice,
  useGetDeviceAttributes,
  useGetDeviceTypes
} from 'hooks/devices/device';
import { AutoSuggestProps, DropDownProps, DLC_TYPE, FormActions } from 'types/common';
import { Attributes, Device, DeviceProfile, DeviceTag, DeviceType } from 'types/device';
import { DeviceSchema } from './device-form-validations';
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
  CircularProgress,
  Chip,
  Checkbox
} from '@mui/material';
import LoadingButton from 'components/@extended/LoadingButton';
import { Trash } from 'iconsax-react';
import AlertCustomerDelete from '../../../components/AlertDeleteModal';
import { Typography } from '@mui/material';
import { FormHelperText } from '@mui/material';
import { capitalizeFirstLetter } from 'utils/formatter';
import { StyledGridOverlay } from '@components/third-party';
import { useGetZone } from 'hooks/zone/zone';
import { Zone, ZoneParams } from 'types/zone';
import { useGetComProtocols } from 'hooks/com-protocols/comprotocol';
import { ComProtocol } from 'types/protocols';
import { findItemById, findItemId } from 'utils/itemFinder';
import _ from 'lodash';
import { useParams } from 'next/navigation';
import { useGetDeviceProfiles } from 'hooks/lorawan/lorawan';
import { useGetSiteByHostName } from 'hooks/site/site';
import { UserActivityLogPayload } from 'types/unit-activity-report';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { useAuthStore } from 'store/auth';
import { useTableFilters } from 'hooks/useTableFilters';

const DeviceForm = ({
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
  const { filters } = useTableFilters('site-summary');
  const [loading, setLoading] = useState<boolean>(false);
  const [attributes, setAttributes] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<{ value: string; label: string }[]>([]);
  const { user } = useAuthStore();

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const createDevice = useCreateDevice(logActivityChange);
  const editDevice = useEditDevice(logActivityChange);
  const deleteDevice = useDeleteDevice(logActivityChange);
  const monitoringEnvironment = process.env.NEXT_PUBLIC_ENVIRONMENT;

  const zoneParams: ZoneParams = {
    pageNumber: 1,
    perPage: 100, //NOTE: this will fetch the zone list upto 100 zones per page, reason for adding this is, we have used offset pagination for the get all zones api and dropdown is not supported lazy loading or infinite scolling. In future, please adjust the value based on the requirment
    hostName: id as string
  };

  const { isLoading: loadingAttributes, data: attributeList } = useGetDeviceAttributes();

  const { isLoading: siteLoading, data: siteData } = useGetSiteByHostName(id as string);

  const { isFetching, data: device, isLoading: isDeviceLoading } = useGetDevice(deviceId as string, action === FormActions.EDIT, true);

  const { isLoading: loadingZones, data: zoneList } = useGetZone(zoneParams);

  const { isLoading: loadingDeviceTypes, data: deviceTypesList } = useGetDeviceTypes();

  const { isLoading: loadingProtocols, data: protocolList } = useGetComProtocols();

  const { isLoading: loadingDeviceProfiles, data: deviceProfileList } = useGetDeviceProfiles();

  useEffect(() => {
    if (deviceTypesList && deviceTypesList.length > 0) {
      if (typeof window !== 'undefined') {
        (window as any).__deviceTypesList = deviceTypesList;
      }
    }

    if (attributeList && attributeList.length > 0) {
      if (typeof window !== 'undefined') {
        (window as any).__attributeList = attributeList;
      }
    }
  }, [deviceTypesList, attributeList]);

  useEffect(() => {
    if (action === FormActions.EDIT && device?.attributes && device?.attributes?.length > 0) {
      setLoading(true);
      const attributeNames = device?.attributes?.reduce((result: string[], item) => {
        const attribute = attributeList?.find((attribute) => attribute?.id === item?.attributeId);
        if (attribute) {
          result.push(attribute.name);
        }
        return result;
      }, []);

      if (attributeNames.length > 0) {
        setAttributes(attributeNames);
        setFieldValue('attributeIds', attributeNames);
        setLoading(false);
      }
    }
  }, [loadingAttributes, device]);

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
      const deviceTypes = deviceTypesList
        ?.filter((data: DeviceType) => data.name !== 'GATEWAY')
        .map((data: DeviceType) => {
          return {
            value: data.id,
            label: data.name
          };
        });
      return deviceTypes as DropDownProps[];
    }
    return [];
  };

  const getComProtocols = () => {
    if (protocolList && protocolList?.length > 0) {
      const protocols = protocolList?.map((data: ComProtocol) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return protocols as DropDownProps[];
    }
    return [];
  };

  const getAttributes = () => {
    if (attributeList && attributeList?.length > 0) {
      const attributes = attributeList?.map((data: Attributes) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return attributes;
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

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    closeModal(false);
  };

  const handleDelete = async () => {
    deleteDevice
      .mutateAsync({
        id: device?.id as string,
        hostname: siteData?.hostName as string,
        user: { firstName: user?.firstName, lastName: user?.lastName },
        description: `Deleted device ${device?.name}`,
        monitoringEnvironment: monitoringEnvironment as string,
        unitNumber: device?.unitNumber ?? null
      })
      .then(() => {
        setOpenAlert(false);
        closeModal(false);
      });
  };

  const getInitialValues = () => {
    let newDevice: Device = {
      name: '',
      zoneId: '',
      deviceTypeId: '',
      unitNumber: undefined,
      deviceEUI: '',
      comProtocolId: '',
      attributeIds: [],
      deviceProfileId: '',
      batteryLevel: 0,
      externalPowerSource: false,
      tags: []
    };
    if (action === FormActions.EDIT && !_.isNil(device)) {
      // You can prepopulate tags if available
      const deviceProfileLabel = deviceProfileList?.find((profile: any) => profile.id === device.deviceProfileId)?.name || '';
      newDevice = {
        ...newDevice,
        name: device.name,
        zoneId: zoneList?.data?.find((zone: Zone) => zone.id === device.zoneId)?.name || '',
        deviceTypeId: findItemById(getDeviceTypes(), device?.deviceTypes?.[0]?.deviceTypeId || ''),
        deviceEUI: device.deviceEUI,
        unitNumber: device.unitNumber,
        comProtocolId: findItemById(getComProtocols(), device?.comProtocols?.[0]?.comProtocolId || ''),
        attributeIds: device.attributeIds,
        deviceProfileId: deviceProfileLabel,
        batteryLevel: device.batteryLevel ?? 0,
        externalPowerSource: device.externalPowerSource ?? false,
        tags: device.tags ? device.tags.map((dt) => dt.tag) : []
      };
    }
    return newDevice;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: DeviceSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const zone = zoneList?.data?.find((zone: Zone) => zone.name === values.zoneId);

      // Process attributes from the state
      const selectedAttributes = attributes.reduce((result: string[], item) => {
        const attribute = getAttributes().find((attribute) => attribute.label === item);
        if (attribute) {
          result.push(attribute.value);
        }
        return result;
      }, []);

      const currentDeviceTypeId: string | undefined = values.deviceTypeId
        ? deviceTypesList?.find((dt) => dt.id === values.deviceTypeId)
          ? values.deviceTypeId
          : findItemId(getDeviceTypes(), values.deviceTypeId)
        : undefined;

      const formData: Device & { dlcType?: DLC_TYPE } = {
        name: values?.name,
        deviceTypeId: currentDeviceTypeId as string,
        deviceEUI: values.deviceEUI,
        unitNumber: values.unitNumber,
        comProtocolId: values.comProtocolId ? findItemId(getComProtocols(), values.comProtocolId) : undefined,
        zoneId: zone?.id as string,
        attributeIds: selectedAttributes,
        deviceProfileId: values.deviceProfileId ? findItemId(getDeviceProfiles(), values.deviceProfileId) : undefined,
        hostName: id as string,
        orgName: filters.orgName as string,
        tags: values.tags,
        dlcType: siteData?.dlcType as DLC_TYPE,
        monitoringEnvironment: monitoringEnvironment
      };

      if (action === FormActions.ADD) {
        delete formData.id;
        createDevice
          .mutateAsync({
            user: { firstName: user?.firstName, lastName: user?.lastName },
            payload: formData,
            description: `Created device ${formData.name}`
          })
          .then(() => {
            closeModal(false);
          });
      } else {
        delete formData.dlcType;

        // Find the actual device type object from the list
        const deviceTypeObj = deviceTypesList?.find((dt) => dt.id === currentDeviceTypeId);
        const deviceTypeLabel = deviceTypeObj?.name || values.deviceTypeId;

        // Get previous device type for comparison
        const previousDeviceTypeId: string | undefined = device?.deviceTypes?.[0]?.deviceTypeId;
        const previousDeviceTypeObj = deviceTypesList?.find((dt) => dt.id === previousDeviceTypeId);
        const previousDeviceTypeLabel = previousDeviceTypeObj?.name;

        // Find the actual attribute objects from the list
        const attributeIds = formData.attributeIds as string[];
        const attributeObjects = attributeIds
          .map((id) => {
            return attributeList?.find((attr) => attr.id === id);
          })
          .filter(Boolean);

        const attributeLabels = attributeObjects.map((attr) => attr?.name || '');
        const previousTags = device?.deviceTags?.map((tag) => tag.tag) || [];

        const enhancedPrevData = {
          ...device,
          deviceTypeList: deviceTypesList,
          attributeList: attributeList,
          deviceTypeObjects: [previousDeviceTypeObj].filter(Boolean),
          deviceTypeName: previousDeviceTypeLabel,
          attributeObjects: attributeObjects,
          formattedTags: previousTags.length > 0 ? previousTags.join(', ') : 'None',
          tags: previousTags
        };

        editDevice
          .mutateAsync({
            user: { firstName: user?.firstName, lastName: user?.lastName },
            id: deviceId as string,
            hostname: id as string,
            payload: formData,
            previous: enhancedPrevData,
            deviceTypeLabel: deviceTypeLabel,
            attributeLabels: attributeLabels
          })
          .then(() => {
            closeModal(false);
          });
      }
      setSubmitting(false);
    }
  });

  const ITEM_HEIGHT = 48;
  const ITEM_PADDING_TOP = 8;

  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
        width: 250
      }
    }
  };

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  useEffect(() => {
    if (action === FormActions.EDIT && device?.attributes && device?.attributes?.length > 0) {
      setLoading(true);
      const attributeNames = device?.attributes?.reduce((result: string[], item) => {
        const attribute = attributeList?.find((attribute) => attribute?.id === item?.attributeId);
        if (attribute) {
          result.push(attribute.name);
        }
        return result;
      }, []);
      setAttributes(attributeNames ?? []);
      setFieldValue('attributeIds', attributeNames ?? []);
      setLoading(false);
    }
  }, [loadingAttributes, loadingProtocols, loadingDeviceProfiles, isFetching, device, attributeList, setFieldValue]);

  useEffect(() => {
    if (action === FormActions.EDIT && device && device.deviceTags) {
      const tagOptions = getDeviceTags();
      const preSelected = device.deviceTags.map((tag) => tagOptions.find((option) => option.value === tag.tag)).filter(Boolean);

      setSelectedTags(preSelected as { value: string; label: string }[]);
      setFieldValue(
        'tags',
        preSelected.map((tag) => tag?.value)
      );
    }
  }, [device, action, setFieldValue]);

  const handleChange = (event: SelectChangeEvent<typeof attributes>) => {
    const {
      target: { value }
    } = event;
    const selectedValues = typeof value === 'string' ? value.split(',') : value;
    setAttributes(selectedValues);
    // Set the attributeIds field in the formik state to match the selected attributes
    setFieldValue('attributeIds', selectedValues);
  };

  const getDeviceTags = () => {
    return Object.values(DeviceTag).map((tag) => ({ value: tag, label: tag }));
  };

  if (
    loadingZones ||
    loadingDeviceTypes ||
    loadingProtocols ||
    loadingAttributes ||
    isFetching ||
    isDeviceLoading ||
    loading ||
    loadingDeviceProfiles ||
    siteLoading
  ) {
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
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Device' : 'Add Device'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item md={10} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="unique-name">Device Name*</InputLabel>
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
                      <InputLabel htmlFor="eui">Device EUI*</InputLabel>
                      <TextField
                        fullWidth
                        disabled={action === FormActions.EDIT}
                        id="eui"
                        placeholder="Enter Device EUI"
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
                          {...getFieldProps('deviceTypeId')}
                          input={<OutlinedInput error={Boolean(touched.deviceTypeId && errors.deviceTypeId)} id="type" />}
                          onChange={(event: SelectChangeEvent<string>) => {
                            setFieldValue('deviceTypeId', event.target.value, true);
                          }}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Type</Typography>;
                            }

                            const selectedType = getDeviceTypes().filter((item) => item.label === selected);
                            return (
                              <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined} </Typography>
                            );
                          }}
                        >
                          {getDeviceTypes().map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.deviceTypeId && errors.deviceTypeId && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.deviceTypeId}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="type">Device Attributes*</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          labelId="type"
                          id="type"
                          multiple
                          value={attributes}
                          displayEmpty
                          input={<OutlinedInput error={Boolean(touched.attributeIds && errors.attributeIds)} id="type" />}
                          onChange={handleChange}
                          renderValue={(selected) => {
                            if (selected.length === 0) {
                              return <Typography color="#9E9E9E">Select Attributes</Typography>;
                            }

                            return (
                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {selected.map((item) => (
                                  <Chip key={item} label={capitalizeFirstLetter(item)} variant="filled" color="primary" size="small" />
                                ))}
                              </Box>
                            );
                          }}
                          MenuProps={MenuProps}
                        >
                          {getAttributes().map((column) => (
                            <MenuItem key={column.value} value={column.label}>
                              <Checkbox checked={attributes.indexOf(column.label) > -1} />
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.attributeIds && errors.attributeIds && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.attributeIds}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="comProtocol">Protocol*</InputLabel>
                      <FormControl fullWidth>
                        <Select
                          displayEmpty
                          id="comProtocol"
                          {...getFieldProps('comProtocolId')}
                          input={<OutlinedInput error={Boolean(touched.comProtocolId && errors.comProtocolId)} id="comProtocol" />}
                          onChange={(event: SelectChangeEvent<string>) => setFieldValue('comProtocolId', event.target.value)}
                          renderValue={(selected) => {
                            if (!selected) {
                              return <Typography color="#9E9E9E">Select Protocol</Typography>;
                            }

                            const selectedType = getComProtocols().filter((item) => item.label === selected);
                            return (
                              <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined} </Typography>
                            );
                          }}
                        >
                          {getComProtocols().map((column: DropDownProps) => (
                            <MenuItem key={column.value} value={column.label}>
                              <ListItemText primary={capitalizeFirstLetter(column.label)} />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      {touched.comProtocolId && errors.comProtocolId && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.comProtocolId}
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
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="tags">Tags</InputLabel>
                      <Autocomplete
                        multiple
                        fullWidth
                        id="tags"
                        options={getDeviceTags()}
                        getOptionLabel={(option) => option.label}
                        value={selectedTags}
                        onChange={(event, newValue) => {
                          setSelectedTags(newValue);
                          setFieldValue(
                            'tags',
                            newValue.map((option) => option.value)
                          );
                        }}
                        renderTags={(value, getTagProps) =>
                          value.map((option, index) => <Chip {...getTagProps({ index })} label={option.label} key={option.value} />)
                        }
                        renderInput={(params) => <TextField {...params} placeholder="Select Tags" />}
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
                    loading={action == FormActions.EDIT ? editDevice.isPending : createDevice.isPending}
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
export default DeviceForm;
