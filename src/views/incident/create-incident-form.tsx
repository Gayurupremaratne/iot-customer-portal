import { useState, useCallback, useEffect } from 'react';
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  DialogContent,
  DialogTitle,
  Divider,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
  useMediaQuery
} from '@mui/material';
import { Close } from '@mui/icons-material';
import { PRIORITIES } from './constants/priorities';
import AssignedTo from './_components/assignedTo';
import { useCreateIncident, useGetIncidentById, useRemoveResources, useUpdateIncident } from 'hooks/incident/incident';
import StyledUploadButton from '@components/StyledUploadButton';
import { enqueueSnackbar } from 'notistack';

import { CustomFile } from 'types/dropzone';
import { FileMetadata } from '@components/StyledUploadButton';
import { MediaContent } from 'types/media-content.type';
import { useGetPresignedUrl } from 'hooks/service-request/service-request';
import { uploadFiletoS3 } from 'api/service-request/service-request';
import { useQueryClient } from '@tanstack/react-query';
import { DropDownProps, FormActions, Status } from 'types/common';
import { StyledGridOverlay } from '@components/third-party';
import { Attachment, Incident } from 'types/incident';
import { IncidentAttachments } from './_components/IncidentAttachments';
import LoadingButton from '@components/@extended/LoadingButton';
import { UploadedFile } from 'types/service-request';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { Trash } from 'iconsax-react';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useParams } from 'next/navigation';
import { ISSUE_TYPES } from './constants/issue-types';
import { capitalizeEachWord } from 'utils/formatter';
import { useGetUnits } from 'hooks/dlc/dlc';
import { Unit } from 'types/unit';
import { useGetAlertType } from 'hooks/alert/alert';
import { AlertTypes } from 'types/alert';

interface CreateIncidentFormProps {
  closeModal: (value: boolean) => void;
  alertData?: any;
  action: FormActions;
  alertId?: string;
}

const INITIAL_FORM_STATE = {
  title: '',
  unitNumber: [],
  priority: '',
  assignedTo: '',
  issueType: '',
  description: '',
  hostName: '',
  alertType: '',
  alertId: '',
  organizationId: '',
  siteId: '',
  assetId: '',
  event: 'CREATE_INCIDENT',
  attachments: []
};

const CreateIncidentForm = ({ closeModal, alertData, action, alertId }: CreateIncidentFormProps) => {
  const queryClient = useQueryClient();
  const isMobile = useMediaQuery((theme: any) => theme.breakpoints.down('sm'));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [uploadingFiles, setUploadingFiles] = useState<Record<string, boolean>>({});
  const [isAnyFileUploading, setIsAnyFileUploading] = useState(false);
  const [show, setShow] = useState<boolean>(false);

  const [files, setFiles] = useState<CustomFile[]>([]);
  const [fileMetadata, setFileMetadata] = useState<FileMetadata[]>([]);

  const { isLoading, data: incResponse } = useGetIncidentById(alertId || '');
  const [incident, setIncident] = useState<Incident>();
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  const { mutate: createIncident, status } = useCreateIncident();
  const resourceId = alertId ?? (alertData ? alertData.id : '');

  const { mutateAsync: deleteResource, isPending: deleteResourcePending } = useRemoveResources(resourceId ?? '');
  const { mutate: updateIncident, isPending: isUpdatePending } = useUpdateIncident(alertData?.id || incident?.id);
  const getPreSignedUrlMutation = useGetPresignedUrl();
  const isSubmitting = status === 'pending';
  const [attachment, setAttachment] = useState<Attachment | undefined>();

  const { data: alertTypesList, isLoading: isAlertTypesLoading } = useGetAlertType();

  const params = useParams();
  const { id } = params;

  useEffect(() => {
    const anyUploading = Object.values(uploadingFiles).some((status) => status);
    setIsAnyFileUploading(anyUploading);
  }, [uploadingFiles]);

  const { data: siteData } = useGetSiteByHostName(alertData?.hostName || id);
  const {
    isLoading: loadingUnits,
    data: unitDataList,
    refetch: refetchUnits
  } = useGetUnits((id as string) || alertData?.hostName || incResponse?.data?.data.hostName);

  const getUnits = (): DropDownProps[] => {
    if (!unitDataList) {
      return [];
    }

    try {
      const unitList = unitDataList.map((item: Unit) => item);

      if (!unitList || unitList.length === 0) {
        return [];
      }

      const units = unitList
        .map((data: Unit) => ({
          value: Number(data.unit),
          label: `${capitalizeEachWord(data.description)} - ${data.unit}`
        }))
        .sort((a: any, b: any) => {
          return a.value - b.value;
        });

      // Add "All" option at the beginning
      const allOption = { value: 'all', label: 'All Units' };
      return [allOption, ...units] as unknown as DropDownProps[];
    } catch (error) {
      enqueueSnackbar('Error processing units', { variant: 'error' });
      return [];
    }
  };

  const getAlertTypes = () => {
    const alertTypes =
      alertTypesList?.map((alertType: any) => ({
        value: alertType._id,
        label: alertType.name
      })) || [];

    // Inject "Other" alert type
    alertTypes.push({ value: 'other', label: 'Other' });

    return alertTypes;
  };

  const [formData, setFormData] = useState(() => {
    // Find the alert type ID that matches the alertData.alertType
    let alertTypeId = alertData?.alertType;
    if (alertData?.alertType && alertTypesList) {
      const matchingAlertType = alertTypesList.find((type: any) => type.name === alertData.alertType || type._id === alertData.alertType);
      alertTypeId = matchingAlertType?._id || alertData.alertType;
    }

    return {
      ...INITIAL_FORM_STATE,
      title: alertData?.title || '',
      assignedTo: alertData?.assignedTo || '',
      description: '',
      unitNumber: alertData?.unitId ? [Number(alertData?.unitId)] : [],
      hostName: alertData?.hostName || siteData?.hostName || incResponse?.data?.data.hostName,
      alertType: alertTypeId,
      issueType: alertData?.issueType || '',
      alertId: alertData?.id || '-',
      organizationId: alertData?.organizationId || siteData?.organizationId || incResponse?.data?.data.organizationId,
      siteId: siteData?.siteIdentifier || '',
      assetId: `${alertData?.alertType}_${alertData?.hostName}` || '-',
      priority: PRIORITIES.find((p) => p.value === alertData?.severity?.toLowerCase())?.value || 'P1',
      attachments: []
    };
  });

  useEffect(() => {
    if (siteData?.siteIdentifier) {
      setFormData((prev) => ({
        ...prev,
        siteId: siteData.siteIdentifier
      }));
    }
  }, [siteData]);

  useEffect(() => {
    refetchUnits();
  }, [incResponse]);

  useEffect(() => {
    if (formData.alertType && formData.siteId && formData.issueType) {
      const unitNumbersStr = Array.isArray(formData.unitNumber) && formData.unitNumber.length > 0 ? formData.unitNumber.join(', ') : 'null';
      if (formData.alertType === AlertTypes.AlertOther) {
        setFormData((prev) => ({
          ...prev,
          title: `Custom-${formData.siteId.trim()}-Unit(s)_${unitNumbersStr}-${formData.alertType}-${formData.issueType}`,
          description: `Site Id: ${formData.siteId.trim()}\nSite Nickname: ${siteData?.nickName || 'N/A'}\nUnit Id(s): ${unitNumbersStr}\nFault Type: ${capitalizeEachWord(formData.alertType.replace(/_/g, ' '))}\nFault Description: ${capitalizeEachWord(formData.issueType.replace(/_/g, ' '))}`
        }));
      } else {
        setFormData((prev) => ({
          ...prev,
          title: `${formData.siteId.trim()}-Unit(s)_${unitNumbersStr}-${formData.alertType}-${formData.issueType}`,
          description: `Site Id: ${formData.siteId.trim()}\nSite Nickname: ${siteData?.nickName || 'N/A'}\nUnit Id(s): ${unitNumbersStr}\nFault Type: ${capitalizeEachWord(formData.alertType.replace(/_/g, ' '))}\nFault Description: ${capitalizeEachWord(formData.issueType.replace(/_/g, ' '))}`
        }));
      }
    }
  }, [formData.alertType, formData.unitNumber, formData.siteId, formData.issueType, siteData?.nickName]);

  useEffect(() => {
    if (incResponse && incResponse) {
      setIncident(incResponse?.data?.data);

      // Find the alert type ID that matches the incident alertType
      let alertTypeId = incResponse.data?.data.alertType;
      if (incResponse.data?.data.alertType && alertTypesList) {
        const matchingAlertType = alertTypesList.find(
          (type: any) => type.name === incResponse.data?.data.alertType || type._id === incResponse.data?.data.alertType
        );
        alertTypeId = matchingAlertType?._id || incResponse.data?.data.alertType;
      }

      const alertData = {
        id: incResponse.data?.data.id,
        severity: incResponse.data?.data.severity,
        alertType: alertTypeId,
        issueType: incResponse.data?.data.issueType,
        title: incResponse.data?.data.title,
        description: incResponse.data?.data.description,
        hostName: incResponse.data?.data.hostName || siteData?.hostName,
        unitNumber: incResponse.data?.data.units
          ? Array.isArray(incResponse.data.data.units)
            ? incResponse.data.data.units
            : [incResponse.data.data.units]
          : [],
        organizationId: incResponse.data?.data.organizationId || siteData?.organizationId,
        alertTypeName: incResponse.data?.data.alertTypeName,
        attachments: incResponse.data?.data.resources,
        assignedTo: incResponse.data?.data.assignedTo?.id,
        priority: PRIORITIES.find((p) => p.value === incResponse.data?.data.priority)?.value as string,
        siteId: incResponse.data?.data.siteId,
        assetId: incResponse.data?.data.assetId,
        alertId: incResponse.data?.data.alertId,
        event: incResponse.data?.data.event
      };

      setFormData(alertData);
    }
  }, [incResponse, alertTypesList]);

  const handleFileChange = useCallback((newFiles: CustomFile[]) => {
    setFiles(newFiles);
  }, []);

  const handleFileMetadataChange = useCallback((metadata: FileMetadata[]) => {
    setFileMetadata(metadata);
  }, []);

  useEffect(() => {
    handleFileUpload();
  }, [files]);

  const formatFieldName = (field: string) => {
    return field
      .replace(/([a-z])([A-Z])/g, '$1 $2') // Add space before uppercase letters
      .replace(/^./, (str) => str.toUpperCase()); // Capitalize first letter
  };

  const validateForm = useCallback(() => {
    const requiredFields: Array<keyof typeof formData> = ['priority', 'assignedTo', 'issueType', 'alertType'];

    const newErrors: Record<string, string> = {};

    requiredFields.forEach((field) => {
      if (field === 'unitNumber') {
        if (!formData[field] || (Array.isArray(formData[field]) && formData[field].length === 0)) {
          newErrors[field] = `${formatFieldName(field)} is required`;
        }
      } else if (!formData[field]?.toString().trim()) {
        newErrors[field] = `${formatFieldName(field)} is required`;
      }
    });

    setErrors(newErrors); // Update state with validation errors
    return Object.keys(newErrors).length === 0; // Return true if no errors
  }, [formData]);

  const handleFileUpload = useCallback(async () => {
    const filesToBeUploaded = files.filter((file) => !uploadedFiles.some((uploadedFile) => uploadedFile.resourceName === file.name));
    for (let index = 0; index < filesToBeUploaded.length; index++) {
      const file = filesToBeUploaded[index];
      const meta = fileMetadata[index];

      // Set uploading state for this file
      setUploadingFiles((prev) => ({
        ...prev,
        [meta.name]: true
      }));

      const payload: MediaContent = {
        fileName: meta.name,
        contentType: meta.type,
        module: 'incident',
        fileSize: meta.size
      };

      try {
        const { data } = await getPreSignedUrlMutation.mutateAsync(payload);

        if (!data || !data.s3Url) {
          throw new Error('Failed to retrieve presigned URL');
        }

        const uploadResponse = await uploadFiletoS3(file as File, data.s3Url);

        if (uploadResponse.status === 200) {
          setUploadedFiles((prev) => [
            ...prev,
            {
              resourceName: meta.name,
              resourceType: meta.type,
              resourceLink: `${data.filePath}/${data.uniqueFileName}`
            }
          ]);
        }
      } catch (error: any) {
        if (error.response?.data?.message?.message === 'Invalid file extension') {
          enqueueSnackbar(`File ${meta.name} has an invalid extension`, { variant: 'error' });
        } else {
          enqueueSnackbar(`Failed to upload ${meta.name}: ${error.message}`, { variant: 'error' });
        }
      } finally {
        // Clear uploading state for this file
        setUploadingFiles((prev) => ({
          ...prev,
          [meta.name]: false
        }));
      }
    }
  }, [setFiles, setFileMetadata, getPreSignedUrlMutation]);

  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    if (isAnyFileUploading) {
      enqueueSnackbar('Please wait for all files to finish uploading', { variant: 'warning' });
      return;
    }

    const payload = {
      title: formData.title,
      assignedTo: formData.assignedTo,
      description: formData.description,
      priority: formData.priority,
      organizationId: formData.organizationId,
      siteId: formData.siteId,
      assetId: formData.assetId,
      alertId: formData.alertId,
      event: formData.event,
      units: formData.unitNumber.length === 0 ? null : formData.unitNumber,
      hostName: formData.hostName,
      alertType: formData.alertType,
      issueType: formData.issueType,
      status: Status.CREATED,
      attachments: uploadedFiles.map((file) => ({
        resourceName: file.resourceName,
        resourceType: file.resourceType,
        resourceLink: file.resourceLink
      }))
    };
    if (!(action === FormActions.EDIT)) {
      createIncident(payload, {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: [
              'CheckExistingIncident',
              {
                hostName: formData.hostName,
                alertType: formData.alertType,
                unitNumber: formData.unitNumber
              }
            ]
          });

          enqueueSnackbar('Incident Created', { variant: 'success' });
          closeModal(false);
        },
        onError: () => {
          enqueueSnackbar('Failed to create Incident', { variant: 'error' });
        }
      });
    } else {
      const { status: _status, ...rest } = payload;
      updateIncident(rest, {
        onSuccess: () => {
          enqueueSnackbar('Incident Updated', { variant: 'success' });
          closeModal(false);
        },
        onError: () => {
          enqueueSnackbar('Failed to update Incident', { variant: 'error' });
        }
      });
    }
  };

  const handleInputChange = useCallback(
    (field: keyof typeof formData) => (event: React.ChangeEvent<{ value: unknown }>) => {
      const value = event.target.value as string;

      setFormData((prev) => ({
        ...prev,
        [field]: value,
        ...(field === 'alertType' && { issueType: ISSUE_TYPE_MAPPING[value] || [] })
      }));

      setErrors((prev) => ({ ...prev, [field]: '' }));
    },
    []
  );

  const handleAssignedToChange = useCallback((newValue: any | null) => {
    setFormData((prev) => ({ ...prev, assignedTo: newValue?.value ?? null }));
    setErrors((prev) => ({ ...prev, assignedTo: '' }));
  }, []);

  const ISSUE_TYPE_MAPPING: Record<string, ISSUE_TYPES[]> = {
    alert_greater5: [ISSUE_TYPES.NOT_COOLING, ISSUE_TYPES.NOT_HEATING, ISSUE_TYPES.VENTILATION_ISSUE],
    alert_tstat_offline: [ISSUE_TYPES.RTU_OFFLINE, ISSUE_TYPES.COMMUNICATION_ISSUE, ISSUE_TYPES.GROUND_LEAK],
    alert_dlc_offline: [ISSUE_TYPES.SITE_POWER_ISSUE, ISSUE_TYPES.EQUIPMENT_ISSUE, ISSUE_TYPES.NETWORK_ISSUE],
    other: [
      ISSUE_TYPES.SENSOR_ISSUE,
      ISSUE_TYPES.CALIBRATION_ISSUE,
      ISSUE_TYPES.HIGH_HUMIDITY,
      ISSUE_TYPES.SITE_NOT_COMFORTABLE,
      ISSUE_TYPES.CUSTOMER_COMPLAINT_EMAIL,
      ISSUE_TYPES.CUSTOMER_COMPLAINT_CALL,
      ISSUE_TYPES.FIRE_ALARM_ISSUE,
      ISSUE_TYPES.MAINTENANCE_ISSUE,
      ISSUE_TYPES.WATER_LEAK_REPORTED,
      ISSUE_TYPES.MECHANICAL_CONTRACTOR_ISSUE
    ]
  };

  // const renderInputField = (field: keyof typeof formData, label: string, multiline = false) => (
  //   <Grid item xs={12}>
  //     <InputLabel htmlFor={field}>{label}</InputLabel>
  //     <TextField
  //       fullWidth
  //       id={field}
  //       value={formData[field]?.toString() || ''}
  //       onChange={handleInputChange(field)}
  //       error={!!errors[field]}
  //       helperText={errors[field]}
  //       multiline={multiline}
  //       rows={multiline ? 4 : undefined}
  //     />
  //   </Grid>
  // );

  const handleDownload = (attachment: Attachment) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${attachment.resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = attachment.resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async () => {
    if (alertId && attachment?.id) {
      await deleteResource({ fileKey: attachment?.id }).then(() => handleClose());
      if (incident?.resources) {
        const filteredIncident = incident.resources.filter((resource) => resource.id !== attachment.id);
        incident.resources = filteredIncident;
      }
    }
  };

  const handleClose = () => {
    setShow(!show);
  };

  return (
    <>
      {isLoading ? (
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1200 }}>
            <DialogTitle>
              <Typography variant="h5">{!alertId ? 'Create Incident' : alertId ? 'Update Incident' : ''}</Typography>
              <IconButton aria-label="close" onClick={() => closeModal(false)} sx={{ position: 'absolute', right: 16, top: 16 }}>
                <Close />
              </IconButton>
            </DialogTitle>
            <Divider />
          </Box>

          <DialogContent sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="unitNumber">Unit Numbers</InputLabel>
                    <Autocomplete
                      multiple
                      id="unitNumber"
                      options={loadingUnits ? [] : getUnits()}
                      value={getUnits().filter((unit: DropDownProps) => {
                        if (unit.value === 'all') {
                          const availableUnits = getUnits().filter((u: any) => u.value !== 'all');
                          return (formData.unitNumber?.length || 0) === availableUnits.length && availableUnits.length > 0;
                        }
                        return (typeof unit.value === 'number' && formData.unitNumber?.includes(unit.value)) || false;
                      })}
                      onChange={(event, newValue) => {
                        // Check if "All" is selected
                        const hasAll = newValue.some((item: any) => item.value === 'all');

                        if (hasAll) {
                          // If "All" is selected, get all unit numbers (excluding the "all" option)
                          const allUnitNumbers = getUnits()
                            .filter((unit: any) => unit.value !== 'all')
                            .map((unit: any) => unit.value);

                          setFormData((prev) => ({
                            ...prev,
                            unitNumber: allUnitNumbers
                          }));
                        } else {
                          // Normal selection - exclude "all" from the values
                          const selectedValues = newValue.filter((item: any) => item.value !== 'all').map((item: any) => item.value);

                          setFormData((prev) => ({
                            ...prev,
                            unitNumber: selectedValues
                          }));
                        }

                        setErrors((prev) => ({ ...prev, unitNumber: '' }));
                      }}
                      getOptionLabel={(option: any) => option.label}
                      isOptionEqualToValue={(option, value) => option.value === value.value}
                      renderInput={(params) => <TextField {...params} placeholder="Select Units" error={!!errors.unitNumber} />}
                      renderTags={(value, getTagProps) =>
                        value.length === 0 ? (
                          loadingUnits ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <CircularProgress size={16} />
                              <span style={{ color: '#666', fontStyle: 'italic' }}>Loading units...</span>
                            </Box>
                          ) : (
                            <span style={{ color: '#666', fontStyle: 'italic' }}>Select Units</span>
                          )
                        ) : (
                          value.map((option, index) => (
                            <Chip {...getTagProps({ index })} key={option.value} label={option.label} size="small" />
                          ))
                        )
                      }
                      loading={loadingUnits}
                      loadingText="Loading units..."
                      noOptionsText="No units available"
                      // disabled={loadingUnits}
                    />
                    {errors.unitNumber && <FormHelperText error>{errors.unitNumber}</FormHelperText>}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="priority">Priority*</InputLabel>
                    <Select
                      fullWidth
                      id="priority"
                      value={formData.priority}
                      onChange={(event) => handleInputChange('priority')(event as any)}
                      error={!!errors.priority}
                    >
                      {PRIORITIES.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                </Grid>
              </Grid>

              {/* {alertData && ( */}
              <Grid item xs={12}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <AssignedTo
                      value={formData.assignedTo}
                      onChange={handleAssignedToChange}
                      error={!!errors.assignedTo}
                      gridProps={{ xs: 12 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="hostName">Host Name*</InputLabel>
                    <TextField fullWidth id="hostName" value={formData.hostName} disabled />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="siteId">Site ID*</InputLabel>
                    <TextField fullWidth id="siteId" value={formData.siteId || 'N/A'} disabled />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="alertType">Alert Type*</InputLabel>
                    <Select
                      fullWidth
                      id="alertType"
                      value={formData.alertType || ''}
                      onChange={(event: SelectChangeEvent<string>) => {
                        const value = event.target.value;
                        setFormData((prev) => ({
                          ...prev,
                          alertType: value,
                          issueType: '' // reset issueType when alertType changes
                        }));
                        setErrors((prev) => ({ ...prev, alertType: '' }));
                      }}
                      error={!!errors.alertType}
                      input={<OutlinedInput placeholder="Select Alert Type" />}
                      displayEmpty
                      disabled={action === FormActions.EDIT}
                    >
                      {isAlertTypesLoading ? (
                        <MenuItem disabled>
                          <CircularProgress size={20} style={{ marginRight: 8 }} />
                          Loading...
                        </MenuItem>
                      ) : (
                        getAlertTypes().map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))
                      )}
                    </Select>
                    {errors.alertType && <FormHelperText error>{errors.alertType}</FormHelperText>}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel htmlFor="issueType">Issue Type*</InputLabel>
                    <Select
                      fullWidth
                      id="issueType"
                      value={formData.issueType}
                      onChange={(event) => handleInputChange('issueType')(event as any)}
                      error={!!errors.issueType}
                    >
                      {!formData.alertType ? (
                        <MenuItem disabled>Select Alert Type first</MenuItem>
                      ) : (
                        (ISSUE_TYPE_MAPPING[formData.alertType] || [])
                          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
                          .map((option) => (
                            <MenuItem key={option} value={option}>
                              {capitalizeEachWord(option.replace(/_/g, ' '))}
                            </MenuItem>
                          ))
                      )}
                    </Select>
                    {errors.issueType && <FormHelperText error>{errors.issueType}</FormHelperText>}
                  </Grid>
                </Grid>
              </Grid>
              {/* )}  */}

              <Grid item xs={12}>
                <InputLabel htmlFor="title">Incident Title</InputLabel>
                <TextField
                  fullWidth
                  id="title"
                  value={formData.title?.toString() || ''}
                  onChange={handleInputChange('title')}
                  error={!!errors.title}
                  helperText={errors.title}
                  multiline={false}
                  rows={1}
                  disabled
                />
              </Grid>
              <Grid item xs={12}>
                <InputLabel htmlFor="description">Description</InputLabel>
                <TextField
                  fullWidth
                  id="description"
                  value={formData.description?.toString() || ''}
                  onChange={handleInputChange('description')}
                  error={!!errors.description}
                  helperText={errors.description}
                  multiline={true}
                  rows={5}
                />
              </Grid>

              {/* {renderInputField('title', 'Incident Title')}
              {renderInputField('description', 'Description', true)} */}
              {action == FormActions.EDIT && (
                <Grid item xs={12}>
                  {incident?.resources && incident?.resources?.length > 0 && (
                    <Box sx={{ pt: 2 }}>
                      <IncidentAttachments
                        attachments={incident?.resources}
                        onDownload={handleDownload}
                        onDelete={(e) => {
                          setAttachment(e);
                          setShow(true);
                        }}
                        showDelete={action == FormActions.EDIT}
                      />
                    </Box>
                  )}
                </Grid>
              )}
              <Grid item xs={12}>
                <StyledUploadButton
                  onFileMetadataChange={handleFileMetadataChange}
                  onFileChange={handleFileChange}
                  uploadingFiles={uploadingFiles}
                  setUploadedFiles={setUploadedFiles}
                />
              </Grid>
            </Grid>
          </DialogContent>

          <Box sx={{ borderTop: 1, borderColor: 'divider', p: 3, bgcolor: 'background.paper' }}>
            <Stack direction={isMobile ? 'column' : 'row'} spacing={2} justifyContent="flex-end">
              <Button variant="outlined" onClick={() => closeModal(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <LoadingButton
                disabled={isSubmitting || deleteResourcePending}
                loading={isSubmitting || isUpdatePending}
                loadingPosition="end"
                onClick={handleSubmit}
                variant="contained"
              >
                {!isUpdatePending && (action == FormActions.EDIT ? 'Save' : 'Create')}
              </LoadingButton>
            </Stack>
          </Box>
          {attachment && show && (
            <AlertDeleteModal
              loading={deleteResourcePending}
              buttonFunction={() => handleDelete()}
              handleClose={handleClose}
              icon={<Trash />}
              headerText={`Are you sure you want to delete ${attachment?.resourceName}?`}
              open={show}
              subText={'You cannot undo this action. This attachment will be permanently deleted.'}
              primaryBtnText={'Delete'}
            />
          )}
        </Box>
      )}
    </>
  );
};

export default CreateIncidentForm;
