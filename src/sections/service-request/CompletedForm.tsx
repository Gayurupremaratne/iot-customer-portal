import { useState } from 'react';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';
import 'react-quill/dist/quill.snow.css';

// TYPES
import LoadingButton from 'components/@extended/LoadingButton';
import { Box, Chip, FormHelperText, Stack, Typography, useTheme } from '@mui/material';
import { useAuthStore } from 'store/auth';
import { ServiceRequest, SR_STATUS, UpdateSRStatus } from 'types/service-request';
import { capitalizeEachWord } from 'utils/formatter';
import { CompleteSchema } from './complete-form-validation';
import { useUpdateSRStatus } from 'hooks/service-request/service-request';

const CompleteSRForm = ({ serviceRequest, closeModal }: { serviceRequest?: ServiceRequest; closeModal: (value: boolean) => void }) => {
  const { user } = useAuthStore.getState();
  const [finalMessage, setFinalMessage] = useState('');
  const updateSRStatus = useUpdateSRStatus();
  const theme = useTheme();

  const getInitialValues = () => {
    const updateSR: UpdateSRStatus = {
      actualCost: 0,
      finalMessage: '',
      updatedBy: '',
      updatedByName: '',
      status: ''
    };
    return updateSR;
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: CompleteSchema,
    enableReinitialize: false,
    onSubmit: async (values, { setSubmitting }) => {
      const payload: UpdateSRStatus = {
        actualCost: values.actualCost,
        finalMessage: finalMessage,
        status: SR_STATUS.COMPLETED,
        updatedBy: user?.id,
        updatedByName: user?.firstName + ' ' + user?.lastName
      };

      try {
        await updateSRStatus.mutateAsync({ id: serviceRequest?.id as string, payload: payload });
        closeModal(false);
      } catch (error) {
        console.error('Error occurred while submitting the form:', error);
      } finally {
        setSubmitting(false);
      }
    }
  });

  const handleInputChange = (e: any) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      formik.setFieldValue('actualCost', value);
    }
  };
  const { errors, touched, handleSubmit, isSubmitting, getFieldProps } = formik;

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          {/* <DialogTitle>Create Service Request</DialogTitle> */}
          <DialogTitle>Mark as complete?</DialogTitle>
          <DialogContent sx={{ p: 2.5 }}>
            <Divider />
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid container item xs={12} spacing={2} direction={{ xs: 'column', sm: 'row' }}>
                <Grid item xs={5} direction={{ xs: 'column', sm: 'row' }}>
                  <Box>
                    <Typography variant="h6" fontWeight="bold" color={theme.palette.secondary.darker}>
                      {capitalizeEachWord(serviceRequest?.hostName) || '-'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {serviceRequest?.location || '-'}
                    </Typography>
                  </Box>

                  <Stack direction="row" spacing={1}>
                    <Chip
                      color="warning"
                      variant="outlined"
                      label={`${capitalizeEachWord(serviceRequest?.unit.unitName)} - ${capitalizeEachWord(serviceRequest?.unit.unitId)}`}
                      sx={{
                        textAlign: 'center'
                      }}
                    />
                  </Stack>
                </Grid>
                <Grid item xs={7} direction={{ xs: 'column', sm: 'row' }}>
                  <Box display="flex">
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 1, mb: 2 }}>
                      Estimated Cost :
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color={theme.palette.secondary.darker}>
                      ${serviceRequest?.costEstimate}
                    </Typography>
                  </Box>
                  <InputLabel htmlFor="serviceRequestTitle">Actual Cost</InputLabel>
                  <TextField
                    fullWidth
                    type="text"
                    name="actualCost"
                    value={formik.values.actualCost}
                    onChange={handleInputChange}
                    onBlur={formik.handleBlur}
                    error={formik.touched.actualCost && Boolean(formik.errors.actualCost)}
                    helperText={formik.touched.actualCost && formik.errors.actualCost}
                  />
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <InputLabel htmlFor="finalMessage">Work Performed*</InputLabel>
                <TextField
                  id="finalMessage"
                  fullWidth
                  multiline
                  rows={5}
                  {...getFieldProps('finalMessage')}
                  onChange={(e) => {
                    setFinalMessage(e.target.value);
                    formik.handleChange(e);
                  }}
                />
                {touched.finalMessage && errors.finalMessage && (
                  <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                    {errors.finalMessage}
                  </FormHelperText>
                )}
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Button color="error" onClick={() => closeModal(false)}>
                  Cancel
                </Button>
                <LoadingButton loading={isSubmitting} variant="contained" type="submit" sx={{ ml: 2 }}>
                  Mark as Completed
                </LoadingButton>
              </Grid>
            </Grid>
          </DialogContent>
        </Form>
      </FormikProvider>
    </>
  );
};

export default CompleteSRForm;
