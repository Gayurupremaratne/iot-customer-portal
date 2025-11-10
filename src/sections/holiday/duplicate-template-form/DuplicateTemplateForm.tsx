import LoadingButton from '@components/@extended/LoadingButton';
import { Autocomplete, Button, CircularProgress, DialogActions, InputLabel, Stack } from '@mui/material';

import { TextField } from '@mui/material';
import { DialogContent, DialogTitle, Divider, Grid } from '@mui/material';
import { Form, FormikProvider, useFormik } from 'formik';
import { useAddHoliday, useAddHolidayTemplate, useGetHolidayTemplateById } from 'hooks/holiday-template/holidayTemplate';
import { Holiday, HolidayTemplate, Reoccurence } from 'types/holidayTemplate';
import { useAuthStore } from 'store/auth';
import { HolidayFormSchema } from './holiday-form-validation';
import { Box } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';
import { Customer, CustomerOption } from 'types/customer';
import { useCustomerStore } from 'store/customer';

const DuplicateHolidayForm = ({ holidayTemplateId, closeModal }: { holidayTemplateId: string; closeModal: (value: boolean) => void }) => {
  const createHolidayTemplate = useAddHolidayTemplate();
  const createHoliday = useAddHoliday();
  const { isLoading: loadingHolidayTemplate, data: holidayData } = useGetHolidayTemplateById(holidayTemplateId);
  const { customers } = useCustomerStore.getState();
  const { user: loggedInUser } = useAuthStore.getState();

  const getInitialValues = () => {
    const newHolidayTemplate: HolidayTemplate = {
      name: '',
      organizationId: loggedInUser?.organization?.masterOrganization ? '' : (loggedInUser?.organization?.id as string)
    };

    return newHolidayTemplate;
  };

  const getOrganizations = () => {
    if (Array.isArray(customers) && customers?.length > 0) {
      const customerList = customers?.map((data: Customer) => {
        return {
          id: data.id,
          label: `${data.name + '-' + data.groupId}`
        };
      });

      customerList.sort((a, b) => a.label.localeCompare(b.label));

      return customerList as CustomerOption[];
    }
    return [];
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: HolidayFormSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const formData: HolidayTemplate = {
        name: values.name,
        organizationId: values.organizationId
      };

      createHolidayTemplate.mutateAsync(formData).then(({ data }) => {
        if (holidayData?.DLC3Holiday && Array.isArray(holidayData?.DLC3Holiday) && holidayData?.DLC3Holiday?.length > 0) {
          holidayData?.DLC3Holiday.map(async (holiday: Holiday) => {
            const payload: Reoccurence = {
              type: holiday.recurrencePattern.type,
              interval: holiday.recurrencePattern.interval,
              dayOfMonth: holiday.recurrencePattern.dayOfMonth,
              weekOfMonth: holiday.recurrencePattern.weekOfMonth,
              dayOfWeek: holiday.recurrencePattern.dayOfWeek,
              month: holiday.recurrencePattern.month,
              startDate: holiday.recurrencePattern.startDate,
              endDate: holiday.recurrencePattern.endDate,
              description: holiday.description,
              holidayTemplateId: data.id as string
            };

            createHoliday.mutateAsync(payload);
          });
        }
        closeModal(false);
      });

      setSubmitting(false);
    }
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setFieldValue } = formik;

  if (loadingHolidayTemplate) {
    return (
      <Box sx={{ p: 5, height: '55vh' }}>
        <StyledGridOverlay sx={{ height: '55vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{'Duplicate Holiday Template'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3} sx={{ p: 2, pl: 3 }}>
              <Grid item sm={6} xs={12}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="name">Template Name*</InputLabel>
                  <TextField
                    fullWidth
                    id="name"
                    placeholder="Template Name"
                    {...getFieldProps('name')}
                    error={Boolean(touched.name && errors.name)}
                    helperText={touched.name && errors.name}
                  />
                </Stack>
              </Grid>
              {customers?.length && (
                <Grid item sm={6} xs={12}>
                  <Stack spacing={1}>
                    <InputLabel htmlFor="customer">Organization*</InputLabel>
                    <Autocomplete
                      fullWidth
                      id="customer"
                      options={getOrganizations()}
                      value={getOrganizations().find((option) => option.id === values.organizationId) || null}
                      disabled={!loggedInUser?.organization?.masterOrganization}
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
                        if (newValue) {
                          setFieldValue('organizationId', newValue?.id);
                        } else {
                          setFieldValue('organizationId', null);
                        }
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
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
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
                  loading={createHolidayTemplate.isPending || isSubmitting}
                  loadingPosition="end"
                  type="submit"
                  variant="contained"
                >
                  Add
                </LoadingButton>
              </Stack>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
    </>
  );
};

export default DuplicateHolidayForm;
