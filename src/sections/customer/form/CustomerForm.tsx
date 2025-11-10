import { ChangeEvent, useEffect, useState } from 'react';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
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
import ListItemText from '@mui/material/ListItemText';
import DialogContent from '@mui/material/DialogContent';
import OutlinedInput from '@mui/material/OutlinedInput';
import DialogActions from '@mui/material/DialogActions';
import Select, { SelectChangeEvent } from '@mui/material/Select';

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';

// ASSETS
import { Camera, CloseCircle, Trash } from 'iconsax-react';

// TYPES
import FormHelperText from '@mui/material/FormHelperText/FormHelperText';
import { DropDownProps, FormActions } from 'types/common';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import AlertCustomerDelete from '../../../components/AlertDeleteModal';
import { capitalizeFirstLetter } from 'utils/formatter';
import { CustomerSchema } from './customer-form-validation';
import { Customer, CustomerStatus } from 'types/customer';
import LoadingButton from 'components/@extended/LoadingButton';
import { useCreateCustomer, useDeleteCustomer, useEditCustomer } from 'hooks/customer/customer';
import { ThemeMode } from 'types/config';
import { FormLabel } from '@mui/material';
import Avatar from '@components/@extended/Avatar';
import { MediaContent } from 'types/media-content.type';
import { useGetSignedUrl } from 'hooks/media-content/media-content';
import { uploadFile } from 'api/content-upload/content-upload';
import { CircularProgress } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';

const statusOptions: DropDownProps[] = [
  { value: 1, label: CustomerStatus.ACTIVE },
  { value: 2, label: CustomerStatus.DISABLED }
];

const CustomerForm = ({
  customer,
  action,
  closeModal
}: {
  customer?: Customer | null;
  action: FormActions;
  closeModal: (value: boolean) => void;
}) => {
  const theme = useTheme();
  const createCustomer = useCreateCustomer();
  const editCustomer = useEditCustomer();
  const getSignedUrl = useGetSignedUrl();
  const deleteCustomer = useDeleteCustomer();
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedImage, setSelectedImage] = useState<File | undefined>(undefined);
  const [avatar, setAvatar] = useState<string | undefined>(
    customer?.logoKey && customer.logoKey.trim() !== '' ? `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${customer.logoKey}` : undefined
  );
  useEffect(() => {
    setLoading(false);
  }, []);

  useEffect(() => {
    if (selectedImage) {
      setAvatar(URL.createObjectURL(selectedImage));
    }
  }, [selectedImage]);

  const getInitialValues = (customer: Customer) => {
    let newCustomer: Customer = {
      name: '',
      groupId: '',
      logoKey: ''
    };

    if (action === FormActions.EDIT) {
      const { name, groupId, status, logoKey } = customer;
      newCustomer = {
        name: name,
        groupId: groupId,
        status: status,
        logoKey: logoKey
      };
    }
    return newCustomer;
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
    closeModal(false);
  };

  const handleDelete = async () => {
    deleteCustomer.mutateAsync(customer?.id as string).then(() => {
      setOpenAlert(false);
      closeModal(false);
    });
  };

  const formik = useFormik({
    initialValues: getInitialValues(customer!),
    validationSchema: CustomerSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      let { logoKey } = values;
      if (!_.isNil(selectedImage && _.isNil(logoKey))) {
        const payload: MediaContent = {
          fileName: selectedImage?.name,
          contentType: selectedImage?.type,
          module: 'organization-media',
          fileSize: selectedImage?.size
        };
        try {
          // Call signed url api
          const { data } = await getSignedUrl.mutateAsync(payload);

          // Upload file to s3
          if (data) {
            const fileUploadResponse = await uploadFile(selectedImage as File, data.s3Url);

            if (fileUploadResponse.status === 200) {
              logoKey = `organization-media/${data.uniqueFileName}`;
            }
          }
        } catch (error) {
          return;
        }
      }

      if (action === FormActions.ADD) {
        const formData: Customer = {
          status: CustomerStatus.ACTIVE,
          logoKey: logoKey ? logoKey : undefined,
          name: values.name
        };

        createCustomer.mutateAsync(formData).then(() => {
          closeModal(false);
        });
      } else {
        const formData: Customer = {
          id: customer?.id as string,
          logoKey: logoKey ? logoKey : undefined,
          groupId: values.groupId,
          name: values.name,
          status: values.status
        };
        editCustomer.mutateAsync({ id: customer?.id as string, payload: formData }).then(() => {
          closeModal(false);
        });
      }
      setSubmitting(false);
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  if (loading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3}>
                <Stack direction="row" justifyContent="center" sx={{ mt: 3 }}>
                  <CloseCircle
                    size={20}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setAvatar(undefined);
                      setFieldValue('logoKey', undefined);
                      setSelectedImage(undefined);
                    }}
                  />
                  <FormLabel
                    htmlFor="change-avtar"
                    sx={{
                      position: 'relative',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      '&:hover .MuiBox-root': { opacity: 1 },
                      cursor: 'pointer'
                    }}
                  >
                    <Avatar alt="Avatar 1" src={avatar} sx={{ width: 100, height: 100, border: '1px dashed' }} />
                    <Box
                      sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        backgroundColor: theme.palette.mode === ThemeMode.DARK ? 'rgba(255, 255, 255, .75)' : 'rgba(0,0,0,.65)',
                        width: '100%',
                        height: '100%',
                        opacity: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Stack spacing={0.5} alignItems="center">
                        <Camera style={{ color: theme.palette.secondary.lighter, fontSize: '2rem' }} />
                        <Typography sx={{ color: 'secondary.lighter' }}>Upload</Typography>
                      </Stack>
                    </Box>
                  </FormLabel>
                  <TextField
                    type="file"
                    id="change-avtar"
                    placeholder="Outlined"
                    variant="outlined"
                    sx={{ display: 'none' }}
                    inputProps={{ accept: 'image/png, image/jpg, image/jpeg' }}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectedImage(e.target.files?.[0])}
                  />
                </Stack>
              </Grid>
              <Grid item md={8} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3} sx={{ mt: 2 }}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="name">Customer Name*</InputLabel>
                      <TextField
                        fullWidth
                        id="name"
                        placeholder="Enter Customer Name"
                        {...getFieldProps('name')}
                        error={Boolean(touched.name && errors.name)}
                        helperText={touched.name && errors.name}
                      />
                    </Stack>
                  </Grid>
                  {action === FormActions.EDIT && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="status">Status*</InputLabel>
                        <FormControl fullWidth>
                          <Select
                            displayEmpty
                            id="status"
                            {...getFieldProps('status')}
                            input={<OutlinedInput error={Boolean(touched.status && errors.status)} id="status" />}
                            onChange={(event: SelectChangeEvent<string>) => setFieldValue('status', event.target.value)}
                            renderValue={(selected) => {
                              if (!selected) {
                                return <Typography color="custom.main">Select Status</Typography>;
                              }

                              const selectedType = statusOptions.filter((item) => item.label === selected);
                              return (
                                <Typography variant="subtitle2">
                                  {selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}{' '}
                                </Typography>
                              );
                            }}
                          >
                            {statusOptions.map((column: DropDownProps) => (
                              <MenuItem key={column.value} value={column.label}>
                                <ListItemText primary={capitalizeFirstLetter(column.label)} />
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {touched.status && errors.status && (
                          <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                            {errors.status}
                          </FormHelperText>
                        )}
                      </Stack>
                    </Grid>
                  )}
                  {action === FormActions.EDIT && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="groupId">Group Id*</InputLabel>
                        <TextField
                          fullWidth
                          id="groupId"
                          placeholder="Enter Group Id"
                          {...getFieldProps('groupId')}
                          disabled={true}
                          error={Boolean(touched.groupId && errors.groupId)}
                          helperText={touched.groupId && errors.groupId}
                        />
                      </Stack>
                    </Grid>
                  )}
                </Grid>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {action == 'Edit' && (
                  <Tooltip placement="top" title="Delete Customer">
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
                    fullWidth
                    disabled={isSubmitting}
                    loading={(action == FormActions.EDIT ? editCustomer.isPending : createCustomer.isPending) || isSubmitting}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {action == FormActions.EDIT && !editCustomer.isPending ? 'Update' : ''}
                    {action !== FormActions.EDIT && !createCustomer.isPending ? 'Add' : ''}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
      {action == 'Edit' && customer && (
        <AlertCustomerDelete
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${customer?.name}?`}
          open={openAlert}
          subText={'You cannot undo this action. All text and information associated with this customer will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};

export default CustomerForm;
