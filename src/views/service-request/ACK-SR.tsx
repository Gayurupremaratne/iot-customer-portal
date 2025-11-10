'use client';

import { useEffect, useRef, useState } from 'react';

import { useSearchParams } from 'next/navigation';

// MATERIAL - UI
import { Box, Grid, Typography, Button, Card, CardContent, Divider, InputLabel } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// THIRD - PARTY
import { Form, FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';

// COMPONENTS
import { capitalizeEachWord, capitalizeFirstLetter, TimeFormatWithSeconds } from 'utils/formatter';
import { SR_STATUS, UpdateSRStatusToAck } from 'types/service-request';
import AuthBackground from '../../../public/assets/images/auth/AuthBackground';
import Logo from 'components/logo';
import axios from 'axios';
import { enqueueSnackbar } from 'notistack';
import moment from 'moment';

const ACKSR = () => {
  const theme = useTheme();
  const searchParams = useSearchParams();
  const isProcessing = useRef<boolean>(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const srId = searchParams.get('srId');
  const srUUID = searchParams.get('srUUID');
  const srTitle = decodeURIComponent(searchParams.get('srTitle') || '');
  const srDescription = decodeURIComponent(searchParams.get('description') || '');
  const srDate = decodeURIComponent(searchParams.get('createdDate') || '');
  const srUnit = decodeURIComponent(searchParams.get('unit') || '');
  const hostName = decodeURIComponent(searchParams.get('hostName') || '');
  const srLocation = decodeURIComponent(searchParams.get('location') || '');
  const userEmail = decodeURIComponent(searchParams.get('userEmail') || '');
  const userToken = decodeURIComponent(searchParams.get('token') || '');

  useEffect(() => {
    if (!srId && !srUUID && !userEmail && !userToken) {
      enqueueSnackbar('Unauthorized', { variant: 'error' });
    }

    if (!isProcessing.current) {
      isProcessing.current = true;
    }
  }, [srId, srUUID, userEmail, userToken]);

  // Validation Schema
  const validationSchema = Yup.object().shape({
    arrivalTime: Yup.date().required('Arrival time is required'),
    remark: Yup.string()
  });

  // Formik form
  const formik = useFormik({
    initialValues: {
      arrivalTime: ''
      // remark: ''
    },
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      const payload: UpdateSRStatusToAck = {
        status: SR_STATUS.ACKNOWLEDGED,
        arrivalTime: values.arrivalTime ? new Date(values.arrivalTime) : undefined,
        email: userEmail,
        token: userToken
      };

      try {
        // Use direct axios call without authentication headers
        const response = await axios.patch(
          `${process.env.NEXT_PUBLIC_APP_API_URL}/api/cmms/service-request/public/${srUUID}/acknowledge`,
          payload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Browser-Time': new Date().toISOString(),
              'Browser-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
            }
          }
        );

        // Check if the response contains an error message even though it's a successful HTTP response
        if (response?.data?.data?.status >= 400) {
          enqueueSnackbar(response.data.data.message, { variant: 'error' });
        } else if (response?.data?.status >= 400) {
          enqueueSnackbar(response.data.message, { variant: 'error' });
        } else {
          setIsSuccess(true);
          enqueueSnackbar('Service Request Acknowledged', { variant: 'success' });
        }
      } catch (error: any) {
        console.error('Error occurred while submitting the form:', error);

        // Check for specific error response structure
        if (error?.response?.data?.message) {
          enqueueSnackbar(error.response.data.message, { variant: 'error' });
        } else if (error?.response?.data?.data?.message) {
          enqueueSnackbar(error.response.data.data.message, { variant: 'error' });
        } else {
          enqueueSnackbar('Failed to acknowledge service request', { variant: 'error' });
        }
      } finally {
        formik.setSubmitting(false);
      }
    }
  });

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ minHeight: '100vh' }}>
        <AuthBackground />
        <Grid container direction="column" justifyContent="center" sx={{ minHeight: '100vh' }}>
          <Grid item xs={12}>
            <Grid
              alignItems="center"
              container
              item
              justifyContent="center"
              sx={{ minHeight: { xs: 'calc(100vh - 210px)', sm: 'calc(100vh - 134px)', md: 'calc(100vh - 112px)' } }}
              xs={12}
            >
              <Grid item sx={{ width: '100%', maxWidth: { xs: 500, md: 600, lg: 700 } }}>
                <Grid item sx={{ textAlign: 'center', my: 5 }} xs={12}>
                  <Logo height={130} width={200} />
                </Grid>
                <Box
                  sx={{
                    maxWidth: { xs: 500, md: 600, lg: 700 },
                    margin: { xs: 2.5, md: 3 },
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 3,
                    p: { xs: 2, sm: 3, md: 4, xl: 5 }
                  }}
                >
                  {isSuccess ? (
                    // Success State
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <Typography variant="h4" color="success.main" sx={{ mb: 2 }}>
                        ✓ Service Request Acknowledged.
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                        Your service request has been successfully acknowledged. Please attend to this service request at the time you have
                        selected.
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Thank you for using our service.
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Grid item xs={12} sx={{ textAlign: 'center' }}>
                        <Typography variant="h3" sx={{ mb: 1 }}>
                          Service Request
                        </Typography>
                      </Grid>

                      {/* Service Request Details Card */}
                      <Card
                        sx={{
                          mb: 3,
                          border: '1px solid #e0e0e0',
                          borderRadius: 2
                        }}
                      >
                        <CardContent sx={{ p: 3 }}>
                          {/* Service Request Details Header */}
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                            <Typography variant="h6" fontWeight="bold">
                              Service Request Details
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {srId}
                            </Typography>
                          </Box>

                          {/* Details Grid */}
                          <Box sx={{ mb: 2 }}>
                            {/* Title Row */}
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                Title:
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {capitalizeFirstLetter(srTitle || '')}
                              </Typography>
                            </Box>

                            {/* Site Row */}
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                Site:
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {capitalizeFirstLetter(hostName || '')}
                              </Typography>
                            </Box>

                            {/* Address Row */}
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                Address:
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {capitalizeFirstLetter(srLocation || '')}
                              </Typography>
                            </Box>

                            {/* Asset Row */}
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1,
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                Asset(s):
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {capitalizeEachWord(srUnit || '')}
                              </Typography>
                            </Box>

                            {/* Created Date Row */}
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                py: 1
                              }}
                            >
                              <Typography variant="body2" fontWeight="medium">
                                Created date:
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {srDate ? moment(srDate).format(TimeFormatWithSeconds) : ''}
                              </Typography>
                            </Box>
                          </Box>
                          <Divider sx={{ my: 2 }} />
                          {/* Description */}
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                            {capitalizeFirstLetter(srDescription || '')}
                          </Typography>
                        </CardContent>
                      </Card>
                      <Divider sx={{ my: 0 }} />

                      {/* Formik Form Section */}
                      <FormikProvider value={formik}>
                        <Form>
                          <CardContent>
                            <Grid p={2} mt={0}>
                              <Grid item xs={12} sm={12}>
                                <InputLabel htmlFor="arrivalTime">Estimated Arrival</InputLabel>
                                <DateTimePicker
                                  value={formik.values.arrivalTime ? new Date(formik.values.arrivalTime) : null}
                                  onChange={(newValue) => {
                                    formik.setFieldValue('arrivalTime', newValue ? newValue.toISOString() : '');
                                  }}
                                  slotProps={{
                                    textField: {
                                      fullWidth: true,
                                      error: formik.touched.arrivalTime && Boolean(formik.errors.arrivalTime),
                                      helperText: formik.touched.arrivalTime && formik.errors.arrivalTime,
                                      onBlur: formik.handleBlur
                                    }
                                  }}
                                  minDateTime={new Date()}
                                  disablePast={true}
                                  ampm={false}
                                />
                              </Grid>

                              {/* Action Button */}
                              <Box sx={{ textAlign: 'center', mb: 3 }}>
                                <Button
                                  type="submit"
                                  variant="contained"
                                  size="medium"
                                  disabled={formik.isSubmitting}
                                  sx={{
                                    backgroundColor: theme.palette.primary.main,
                                    color: 'white',
                                    px: 4,
                                    py: 1.5,
                                    borderRadius: 2,
                                    marginTop: 3
                                  }}
                                >
                                  {formik.isSubmitting ? 'Accepting...' : 'Accept'}
                                </Button>
                              </Box>
                            </Grid>
                          </CardContent>
                        </Form>
                      </FormikProvider>
                    </>
                  )}
                </Box>
                <Box sx={{ textAlign: 'center', my: 2 }}>
                  <Typography component="p" gutterBottom variant="body2">
                    © {new Date().getFullYear()} Customer Portal. All Rights Reserved.
                  </Typography>
                  <Typography component="p" variant="body2">
                    Powered by Customer Portal.
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
};

export default ACKSR;
