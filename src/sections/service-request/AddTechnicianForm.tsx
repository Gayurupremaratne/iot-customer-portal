// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
// import moment from 'moment';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
// import { Cancel } from '@mui/icons-material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';
import 'react-quill/dist/quill.snow.css';

// TYPES
import { DropDownProps } from 'types/common';
import LoadingButton from 'components/@extended/LoadingButton';
import { Box, Chip, CircularProgress, FormHelperText, MenuItem, Select, SelectChangeEvent, Typography } from '@mui/material';
import { useAuthStore } from 'store/auth';
import { ServiceRequest, SR_STATUS, UpdateSRStatus } from 'types/service-request';
import { useGetTechniciansFromRole, useUpdateSRStatus } from 'hooks/service-request/service-request';
import { useState } from 'react';
import { TechnicianSchema } from './add-technician-form-validation';
import { User } from 'types/auth';
import { StyledGridOverlay } from '@components/third-party';
import { useRouter } from 'next/navigation';
import AlertStatusChange from '@components/AlertStatusChangeModal';
import { capitalizeEachWord } from 'utils/formatter';

const AddTechnicianForm = ({ serviceRequest, closeModal }: { serviceRequest?: ServiceRequest; closeModal: (value: boolean) => void }) => {
  const updateSRStatus = useUpdateSRStatus();
  const router = useRouter();
  const { user } = useAuthStore.getState();
  const existingTechnicianId = serviceRequest?.technicianId ?? '';
  const initialArrivalTime = serviceRequest?.arrivalTime;
  const [technicianId, setTechnicianId] = useState(serviceRequest?.technicianId ?? '');
  const [technicianName, setTechnicianName] = useState(serviceRequest?.technicianName ?? '');
  const [open, setOpen] = useState<boolean>(false);
  const [arrivalDate, setArrivalDate] = useState<Date | null>(serviceRequest?.arrivalTime ? new Date(serviceRequest?.arrivalTime) : null);
  const [arrivalTimeError, setArrivalTimeError] = useState<boolean>(false);

  const getInitialValues = () => {
    const newSR: UpdateSRStatus = {
      technicianId: serviceRequest?.technicianId ?? '',
      technicianName: serviceRequest?.technicianName ?? '',
      arrivalTime: serviceRequest?.arrivalTime,
      updatedBy: '',
      updatedByName: '',
      status: ''
    };
    return newSR;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: TechnicianSchema,
    enableReinitialize: false,
    onSubmit: async (values, { setSubmitting }) => {
      if (existingTechnicianId == '') {
        const payload: UpdateSRStatus = {
          technicianId: technicianId,
          technicianName: technicianName,
          updatedBy: user?.id,
          updatedByName: user?.firstName + ' ' + user?.lastName,
          status: SR_STATUS.ASSIGNED,
          arrivalTime: arrivalDate ? new Date(arrivalDate) : null
        };

        try {
          await updateSRStatus.mutateAsync({ id: serviceRequest?.id as string, payload: payload });
          closeModal(false);
        } catch (error) {
          console.error('Error occurred while submitting the form:', error);
        } finally {
          setSubmitting(false);
        }
      } else if (hasChanges()) {
        setOpen(true);
      }
    }
  });

  const handleClose = () => {
    setOpen(!open);
  };

  const handleDelete = async (id: string | undefined) => {
    const payload: UpdateSRStatus = {
      technicianId: technicianId,
      technicianName: technicianName,
      updatedBy: user?.id,
      updatedByName: user?.firstName + ' ' + user?.lastName,
      status: SR_STATUS.ASSIGNED,
      arrivalTime: arrivalDate ? new Date(arrivalDate) : null
    };

    try {
      await updateSRStatus.mutateAsync({ id: id as string, payload: payload });
      closeModal(false);
    } catch (error) {
      console.error('Error occurred while submitting the form:', error);
    }
  };

  const { errors, touched, handleSubmit, isSubmitting, setFieldValue } = formik;

  const { isLoading: loadingUsers, data: userDataList } = useGetTechniciansFromRole('technician');

  const getUsers = () => {
    if (userDataList && userDataList?.length > 0) {
      const users = userDataList?.map((data: User) => {
        return {
          value: data.id,
          label: data.firstName + ' ' + data.lastName
        };
      });
      return users as DropDownProps[];
    }
    return [];
  };

  if (loadingUsers) {
    return (
      <Box sx={{ p: 5, height: '35vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  const redirectInvite = () => {
    closeModal(false);
    router.push('/invitations');
  };

  const hasChanges = () => {
    const isTechnicianChanged = existingTechnicianId !== technicianId;
    const isArrivalTimeChanged = initialArrivalTime
      ? new Date(initialArrivalTime).getTime() !== arrivalDate?.getTime()
      : arrivalDate !== null;
    return isTechnicianChanged || isArrivalTimeChanged;
  };

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>Assign Technician for the Service Request</DialogTitle>
          <DialogContent sx={{ p: 2.5 }}>
            <Divider />
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center">
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'left', pl: 3 }}>
                  <Typography variant="h5">Service Request ID</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex' }}>
                  <Typography variant="body1" align="center">
                    {serviceRequest?.srId}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center">
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'left', pl: 3 }}>
                  <Typography variant="h5">Service Request Title</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex' }}>
                  <Typography variant="body1" align="center">
                    {serviceRequest?.title}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center">
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'left', pl: 3 }}>
                  <Typography variant="h5">Site Name</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex' }}>
                  <Typography variant="body1" align="center">
                    {serviceRequest?.hostName}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center">
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'left', pl: 3 }}>
                  <Typography variant="h5">Affected Assets</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {serviceRequest?.unit && serviceRequest?.unit.unitName ? (
                    <Chip
                      color="warning"
                      variant="outlined"
                      label={`${capitalizeEachWord(serviceRequest?.unit.unitName)} - ${capitalizeEachWord(serviceRequest?.unit.unitId)}`}
                    />
                  ) : (
                    <Typography variant="h5">-</Typography>
                  )}
                </Grid>
              </Grid>
            </Grid>
            {/* <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center">
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                  <Typography variant="h5">Arrival Time</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex' }}>
                  <Typography variant="body1" align="center">
                  {serviceRequest?.arrivalTime ? <Typography variant="subtitle1">{moment(serviceRequest?.arrivalTime).format('MM-DD-YYYY, h:mm:ss A')}</Typography> : '-'}
                  </Typography>
                </Grid>
              </Grid>
            </Grid> */}
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item md={12} alignItems="center" justifyContent="center" sx={{ mb: 2 }}>
                <Grid item md={4} sx={{ display: 'flex', justifyContent: 'left', pl: 3 }}>
                  <Typography variant="h5">Message</Typography>
                </Grid>
                <Grid item md={8} sx={{ display: 'flex' }}>
                  <Typography variant="body1" align="justify" sx={{ pr: 2 }}>
                    {serviceRequest?.description}
                  </Typography>
                </Grid>
              </Grid>
            </Grid>
            <Divider />
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item xs={12} spacing={2}>
                <Grid item xs={2}>
                  <InputLabel htmlFor="technician">Select Technician*</InputLabel>
                </Grid>
                <Grid item xs={7}>
                  <Select
                    fullWidth
                    id="technician"
                    value={technicianId}
                    onChange={(event: SelectChangeEvent<string>) => {
                      const selectedValue = event.target.value;
                      const selectedPerson = getUsers().find((column: any) => column.value === selectedValue);
                      setFieldValue('technicianId', selectedValue);
                      setTechnicianId(selectedValue);
                      setTechnicianName(selectedPerson ? selectedPerson.label : '');
                    }}
                  >
                    {getUsers().map((column: any) => (
                      <MenuItem key={column.value} value={column.value}>
                        {column.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.technicianId && errors.technicianId && (
                    <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                      {errors.technicianId}
                    </FormHelperText>
                  )}
                </Grid>

                <Grid item xs={3} sx={{ display: 'flex' }}>
                  <Button color="primary" onClick={redirectInvite} sx={{ marginTop: 2 }}>
                    Add New Technician
                  </Button>
                </Grid>
              </Grid>

              <Grid container item xs={12} spacing={2}>
                <Grid item xs={2}>
                  <InputLabel htmlFor="technician">Arrival Time</InputLabel>
                </Grid>
                <Grid item xs={9}>
                  <LocalizationProvider dateAdapter={AdapterDateFns}>
                    <DateTimePicker
                      sx={{ width: '300px', height: '47px' }}
                      value={arrivalDate}
                      onChange={(newValue) => {
                        if (newValue && newValue < new Date()) {
                          setArrivalTimeError(true);
                        } else {
                          setArrivalTimeError(false);
                          setArrivalDate(newValue);
                        }
                      }}
                      minDateTime={new Date()}
                      disablePast={true}
                      slotProps={{ textField: { placeholder: '' } }}
                    />
                  </LocalizationProvider>
                  {(touched.arrivalTime && errors.arrivalTime) || arrivalTimeError ? (
                    <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                      {errors.arrivalTime || 'Arrival time must be in the future'}
                    </FormHelperText>
                  ) : null}
                </Grid>
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button color="error" onClick={() => closeModal(false)}>
                  Cancel
                </Button>
                <LoadingButton
                  loading={isSubmitting}
                  variant="contained"
                  type="submit"
                  sx={{ ml: 2 }}
                  disabled={!hasChanges() || arrivalTimeError}
                >
                  {existingTechnicianId == '' ? 'Assign' : 'Update'}
                </LoadingButton>
              </Grid>
            </Grid>
          </DialogContent>
        </Form>
        <AlertStatusChange
          buttonFunction={() => handleDelete(serviceRequest?.id)}
          handleClose={handleClose}
          headerText={'Are you sure you want to update?'}
          open={open}
          subText={'Once updated, please make sure that the technician will be notified.'}
          primaryBtnText={'Update'}
        />
      </FormikProvider>
    </>
  );
};

export default AddTechnicianForm;
