import { useCallback, useEffect, useState, useMemo } from 'react';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import moment from 'moment-timezone';

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';
import 'react-quill/dist/quill.snow.css';

// TYPES
import { DropDownProps, FormActions } from 'types/common';
import LoadingButton from 'components/@extended/LoadingButton';
import { Box, CircularProgress, FormHelperText, Chip, IconButton, Tooltip, Autocomplete } from '@mui/material';
import { useParams } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { SRSchema } from './sr-form-validation';
import {
  CreateServiceRequest,
  ResourceDelete,
  ServiceRequest,
  SR_STATUS,
  UpdateServiceRequest,
  UploadedFile,
  EmailRecipient
} from 'types/service-request';
import { useCreateSR, useGetPresignedUrl, useRemoveCMMSResources, useUpdateSR } from 'hooks/service-request/service-request';
import { StyledGridOverlay } from '@components/third-party';
import { useGetUnits } from 'hooks/dlc/dlc';
import dynamic from 'next/dynamic';
import { CustomFile } from 'types/dropzone';
import { FileMetadata } from '@components/StyledUploadButton';
import { MediaContent } from 'types/media-content.type';
import { uploadFiletoS3 } from 'api/service-request/service-request';
import { HttpStatusCode } from 'axios';
import { Unit } from 'types/unit';
import { IncidentAttachments } from 'views/incident/_components/IncidentAttachments';
import { Attachment } from 'types/incident';
import { capitalizeEachWord } from 'utils/formatter';
import AlertDeleteModal from '@components/AlertDeleteModal';
import { Trash, Add, CloseCircle } from 'iconsax-react';
import { useGetSiteByHostName } from 'hooks/site/site';
import { enqueueSnackbar } from 'notistack';

const StyledUploadButton = dynamic(() => import('@components/StyledUploadButton'), {
  ssr: false
});

interface ServiceRequestFormProps {
  serviceRequest?: ServiceRequest;
  action: FormActions;
  closeModal: (value: boolean) => void;
  incidentId?: string;
  defaultUnitId?: any;
  incidentHostName?: any;
}

const ServiceRequestForm = ({
  serviceRequest,
  action,
  closeModal,
  incidentId,
  defaultUnitId,
  incidentHostName
}: ServiceRequestFormProps) => {
  const createSR = useCreateSR();
  const updateSR = useUpdateSR();
  const getSignedUrl = useGetPresignedUrl();
  const now = moment().tz('UTC');
  const { user } = useAuthStore.getState();
  const [message, setMessage] = useState(serviceRequest?.description ?? '');
  const [title, setTitle] = useState<string>(serviceRequest?.title ?? '');
  const [hostName, setHostName] = useState<string>(serviceRequest?.hostName ?? incidentHostName ?? '');
  const [files, setFiles] = useState<CustomFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [fileMetadata, setFileMetadata] = useState<FileMetadata[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<number[]>(defaultUnitId ? [Number(defaultUnitId)] : []);
  const [isUploading, setIsUploading] = useState(false);
  const [attachment, setAttachment] = useState<Attachment | undefined>();
  const [show, setShow] = useState<boolean>(false);

  // Email recipients state
  const [emailRecipients, setEmailRecipients] = useState<EmailRecipient[]>([]);
  const [recipientName, setRecipientName] = useState<string>('');
  const [recipientEmail, setRecipientEmail] = useState<string>('');

  const getSiteLocation = (site: any) => {
    if (!site) {
      return '';
    }
    const { address1, address2, city } = site;
    const locationParts = [address1, address2, city].filter(Boolean);
    return locationParts.join(', ');
  };

  const queryParams = useParams();
  const { id } = queryParams;
  const { mutateAsync: deleteResource, isPending: deleteResourcePending } = useRemoveCMMSResources(serviceRequest?.id || '');

  useEffect(() => {
    if (defaultUnitId) {
      setSelectedUnit(defaultUnitId);
    } else if (serviceRequest?.unit && serviceRequest?.unit.unitId) {
      setSelectedUnit([Number(serviceRequest.unit.unitId)]);
    } else {
      setSelectedUnit([]);
    }
  }, [defaultUnitId, serviceRequest]);

  useEffect(() => {
    setHostName(serviceRequest?.hostName || incidentHostName || '');
  }, []);

  const getInitialValues = (serviceRequest: ServiceRequest) => {
    let newSR: CreateServiceRequest & { emailRecipients: EmailRecipient[] } = {
      assetId: '',
      unitId: defaultUnitId || '',
      units: selectedUnit,
      incidentId: incidentId,
      technicianId: '',
      description: '',
      costEstimate: 0,
      title: title,
      hostName: '',
      status: '',
      createdBy: '',
      createdByName: '',
      resources: [],
      histories: [],
      createdAt: '',
      emailRecipients: []
    };
    if (serviceRequest && action === FormActions.EDIT) {
      newSR = {
        unitId: serviceRequest?.unit?.unitId != null ? serviceRequest.unit.unitId : '',
        incidentId: incidentId,
        technicianId: serviceRequest.technicianId,
        description: serviceRequest.description,
        costEstimate: serviceRequest.costEstimate,
        title: serviceRequest.title,
        hostName: serviceRequest.hostName,
        status: serviceRequest.status,
        createdBy: serviceRequest.createdBy,
        createdByName: serviceRequest.createdByName,
        resources: serviceRequest.resources,
        createdAt: '',
        emailRecipients: []
      };
    }
    return newSR;
  };

  const handleFileChange = useCallback((newFiles: CustomFile[]) => {
    setFiles(newFiles);
  }, []);

  const handleFileMetadataChange = useCallback((metadata: FileMetadata[]) => {
    setFileMetadata(metadata);
  }, []);

  useEffect(() => {
    onHandleFileChange(files, fileMetadata);
  }, [fileMetadata]);

  const handleDownload = (attachment: Attachment) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${attachment.resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = attachment.resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onHandleFileChange = useCallback(
    async (newFiles: CustomFile[], metadata: FileMetadata[]) => {
      if (newFiles.length === 0) {
        return;
      }

      setIsUploading(true);
      const uploadPromises = newFiles.map(async (file, index) => {
        const payload: MediaContent = {
          fileName: metadata[index].name,
          contentType: metadata[index].type,
          module: 'cmms',
          fileSize: metadata[index].size
        };

        try {
          const { data } = await getSignedUrl.mutateAsync(payload);

          if (data) {
            const fileUploadResponse = await uploadFiletoS3(file as File, data.s3Url);
            if (fileUploadResponse.status === HttpStatusCode.Ok) {
              const uploadFile: UploadedFile = {
                resourceType: metadata[index].type,
                resourceName: metadata[index].name,
                resourceLink: `cmms/${data.uniqueFileName}`
              };
              setUploadedFiles((prevFiles) => [...prevFiles, uploadFile]);
            }
          }
        } catch (error) {
          enqueueSnackbar('Error uploading file', { variant: 'error' });
        }
      });

      await Promise.all(uploadPromises);
      setIsUploading(false);
    },
    [setFiles, setFileMetadata]
  );

  const handleAddRecipient = () => {
    if (recipientName.trim() && recipientEmail.trim()) {
      const newRecipient: EmailRecipient = {
        name: recipientName.trim(),
        email: recipientEmail.trim()
      };
      const updatedRecipients = [...emailRecipients, newRecipient];
      setEmailRecipients(updatedRecipients);
      formik.setFieldValue('emailRecipients', updatedRecipients);
      setRecipientName('');
      setRecipientEmail('');
    }
  };

  const handleRemoveRecipient = (index: number) => {
    const updatedRecipients = emailRecipients.filter((_, i) => i !== index);
    setEmailRecipients(updatedRecipients);
    formik.setFieldValue('emailRecipients', updatedRecipients);
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleAddRecipient();
    }
  };

  const isButtonDisabled = useMemo(() => {
    return (
      !recipientName.trim() ||
      !recipientEmail.trim() ||
      (recipientEmail.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail))
    );
  }, [recipientName, recipientEmail]);

  const formik = useFormik({
    initialValues: getInitialValues(serviceRequest!),
    validationSchema: SRSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        if (action === FormActions.ADD) {
          const payload: CreateServiceRequest = {
            units: selectedUnit.length > 0 ? selectedUnit : [],
            incidentId: incidentId,
            description: message,
            costEstimate: values.costEstimate,
            title: title,
            hostName: (id as string) || hostName || incidentHostName,
            locationAddress: getSiteLocation(siteData),
            status: SR_STATUS.CREATED,
            createdBy: user?.id,
            createdByName: user?.firstName + ' ' + user?.lastName,
            resources: uploadedFiles,
            emailRecipients: emailRecipients,
            createdAt: moment(now).format('YYYY-MM-DD HH:mm:ss')
          };

          await createSR.mutateAsync(payload);
          closeModal(false);
        } else if (action === FormActions.EDIT) {
          const payload: UpdateServiceRequest = {
            units: selectedUnit.length > 0 ? selectedUnit : [],
            incidentId: incidentId,
            description: message,
            costEstimate: values.costEstimate,
            title: title,
            hostName: (id as string) || hostName || incidentHostName,
            locationAddress: getSiteLocation(siteData),
            resources: uploadedFiles,
            emailRecipients: emailRecipients,
            updatedBy: user?.id,
            updatedByName: user?.firstName + ' ' + user?.lastName
          };

          await updateSR.mutateAsync({ id: serviceRequest?.id as string, payload: payload });
          closeModal(false);
        }
      } catch (error) {
        enqueueSnackbar('Error occurred while submitting the form', { variant: 'error' });
      } finally {
        setSubmitting(false);
      }
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  const { isLoading: loadingUnits, data: unitDataList } = useGetUnits((id as string) || hostName || incidentHostName);

  const { data: siteData, isLoading: loadingSite } = useGetSiteByHostName(hostName || (id as string) || incidentHostName);

  const getUnits = () => {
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

  const handleInputChange = (e: any) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      formik.setFieldValue('costEstimate', value);
    }
  };

  const handleDelete = async () => {
    if (id && attachment?.id) {
      const resourceObj: ResourceDelete = {
        fileKey: attachment?.resourceLink
      };
      await deleteResource({ resourceObj: resourceObj }).then(() => handleClose());
      if (serviceRequest?.resources) {
        const filteredIncident = serviceRequest.resources.filter((resource) => resource.id !== attachment.id);
        serviceRequest.resources = filteredIncident;
      }
    }
  };

  const handleClose = () => {
    setShow(!show);
  };

  if (loadingUnits || loadingSite) {
    return (
      <Box sx={{ p: 5, height: '35vh' }}>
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
          {/* <DialogTitle>Create Service Request</DialogTitle> */}
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Service Request' : 'Create Service Request'}</DialogTitle>
          <DialogContent sx={{ p: 2.5 }}>
            <Divider />
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={12}>
                <InputLabel htmlFor="serviceRequestTitle">Service Request Title*</InputLabel>
                <TextField
                  fullWidth
                  required
                  id="title"
                  name="title"
                  placeholder={title || 'Enter service request title'}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    formik.setFieldValue('title', e.target.value);
                  }}
                  onBlur={formik.handleBlur}
                  error={touched.title && Boolean(errors.title)}
                />
                {touched.title && errors.title && (
                  <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                    {errors.title}
                  </FormHelperText>
                )}
              </Grid>

              <Grid container item xs={12} spacing={2} direction={{ xs: 'column', sm: 'row' }}>
                <Grid item xs={12} sm={6}>
                  <InputLabel htmlFor="location">Location*</InputLabel>
                  <TextField
                    fullWidth
                    id="location"
                    value={siteData?.hostName || ''}
                    disabled
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'primary.main'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputLabel htmlFor="locationAddress">Location Address*</InputLabel>
                  <TextField
                    fullWidth
                    id="locationAddress"
                    value={getSiteLocation(siteData)}
                    disabled
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: 'primary.main'
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={7}>
                  <InputLabel htmlFor="unit">Unit</InputLabel>
                  <Autocomplete
                    multiple
                    id="unit"
                    options={loadingUnits ? [] : getUnits()}
                    value={getUnits().filter((unit: any) =>
                      unit.value === 'all'
                        ? selectedUnit.length === getUnits().filter((u: any) => u.value !== 'all').length
                        : selectedUnit.includes(unit.value)
                    )}
                    onChange={(event, newValue) => {
                      // Check if "All" is selected
                      const hasAll = newValue.some((item: any) => item.value === 'all');
                      if (hasAll) {
                        // If "All" is selected, get all unit numbers (excluding the "all" option)
                        const allUnitNumbers = getUnits()
                          .filter((unit: any) => unit.value !== 'all')
                          .map((unit: any) => unit.value);
                        setSelectedUnit(allUnitNumbers);
                        setFieldValue('unitId', allUnitNumbers);
                      } else {
                        // Normal selection - exclude "all" from the values
                        const selectedValues = newValue.filter((item: any) => item.value !== 'all').map((item: any) => item.value);
                        setSelectedUnit(selectedValues);
                        setFieldValue('unitId', selectedValues);
                      }
                    }}
                    getOptionLabel={(option: any) => option.label}
                    isOptionEqualToValue={(option, value) => option.value === value.value}
                    renderInput={(params) => <TextField {...params} placeholder="Select Units" />}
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
                  />
                  {touched.assetId && errors.assetId && (
                    <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                      {errors.assetId}
                    </FormHelperText>
                  )}
                </Grid>

                <Grid item xs={5} direction={{ xs: 'column', sm: 'row' }}>
                  <InputLabel htmlFor="costEstimate">Cost Estimate ($)</InputLabel>
                  <TextField
                    fullWidth
                    type="text"
                    name="actualCost"
                    placeholder={'Enter cost estimate'}
                    value={formik.values.costEstimate}
                    onChange={handleInputChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.costEstimate && Boolean(formik.errors.costEstimate)}
                    helperText={formik.touched.costEstimate && formik.errors.costEstimate}
                  />
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <InputLabel htmlFor="description">Message*</InputLabel>
                <TextField
                  id="description"
                  fullWidth
                  multiline
                  rows={5}
                  placeholder={message || 'Enter a message for the recipients'}
                  {...getFieldProps('description')}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    formik.handleChange(e);
                  }}
                />
                {touched.description && errors.description && (
                  <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                    {errors.description}
                  </FormHelperText>
                )}
              </Grid>

              <Grid item xs={12}>
                <InputLabel htmlFor="emailRecipients">Email Recipients*</InputLabel>
                <Box sx={{ mt: 1 }}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={5}>
                      <TextField
                        fullWidth
                        placeholder="Enter name"
                        value={recipientName}
                        onChange={(e) => {
                          const value = e.target.value;
                          setRecipientName(value);
                        }}
                        onKeyPress={handleKeyPress}
                        error={recipientName.length > 50}
                        helperText={
                          recipientName.length > 50 ? 'Name cannot exceed 50 characters' : `${recipientName.length}/50 characters`
                        }
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        placeholder="Enter email address"
                        value={recipientEmail}
                        onChange={(e) => setRecipientEmail(e.target.value)}
                        onKeyPress={handleKeyPress}
                        error={recipientEmail.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)}
                        helperText={
                          recipientEmail.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)
                            ? 'Please enter a valid email address'
                            : ''
                        }
                      />
                    </Grid>
                    <Grid item xs={12} sm={1}>
                      <Tooltip title="Add Email Recipient">
                        <IconButton
                          onClick={handleAddRecipient}
                          disabled={isButtonDisabled}
                          color="primary"
                          sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            backgroundColor: isButtonDisabled ? 'transparent' : 'primary.main',
                            color: isButtonDisabled ? 'inherit' : 'primary.contrastText',
                            '&:hover': {
                              borderColor: 'primary.main',
                              backgroundColor: isButtonDisabled ? 'transparent' : 'primary.dark'
                            },
                            marginTop: '5px'
                          }}
                        >
                          <Add size={20} />
                        </IconButton>
                      </Tooltip>
                    </Grid>
                  </Grid>

                  {emailRecipients.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      {emailRecipients.map((recipient, index) => (
                        <Chip
                          key={`${recipient.name}-${recipient.email}-${index}`}
                          label={`${recipient.name} (${recipient.email})`}
                          onDelete={() => handleRemoveRecipient(index)}
                          deleteIcon={<CloseCircle size={16} />}
                          sx={{ mr: 1, mb: 1 }}
                        />
                      ))}
                    </Box>
                  )}
                  {touched.emailRecipients && errors.emailRecipients && emailRecipients.length === 0 && (
                    <FormHelperText error id="email-recipients-error" sx={{ pl: 1, mt: 1 }}>
                      At least one email recipient is required
                    </FormHelperText>
                  )}
                </Box>
              </Grid>

              {action == FormActions.EDIT && (
                <Grid item xs={12}>
                  {serviceRequest?.resources && serviceRequest?.resources?.length > 0 && (
                    <Box sx={{ pt: 2 }}>
                      <IncidentAttachments
                        attachments={serviceRequest?.resources}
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
                  setUploadedFiles={setUploadedFiles}
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button color="error" onClick={() => closeModal(false)}>
                  Cancel
                </Button>
                <LoadingButton
                  loading={(isUploading && files.length > 0) || isSubmitting}
                  variant="contained"
                  type="submit"
                  sx={{ ml: 2 }}
                  disabled={(isUploading && files.length > 0) || isSubmitting}
                >
                  {action == FormActions.EDIT && !updateSR.isPending ? 'Update' : ''}
                  {action == FormActions.ADD && !createSR.isPending ? 'Create' : ''}
                </LoadingButton>
              </Grid>
            </Grid>
          </DialogContent>
        </Form>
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
      </FormikProvider>
    </>
  );
};

export default ServiceRequestForm;
