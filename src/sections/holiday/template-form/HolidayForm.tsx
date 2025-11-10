import LoadingButton from '@components/@extended/LoadingButton';
import { Autocomplete, Button, DialogActions, InputLabel, Stack } from '@mui/material';

import { TextField } from '@mui/material';
import { DialogContent, DialogTitle, Divider, Grid } from '@mui/material';
import { Form, FormikProvider, useFormik } from 'formik';
import { HolidayFormSchema } from './holiday-form-validation';
import { useAddHolidayTemplate, useEditHolidayTemplate } from 'hooks/holiday-template/holidayTemplate';
import { HolidayTemplate } from 'types/holidayTemplate';
import { FormActions } from 'types/common';
import { useAuthStore } from 'store/auth';
import { useCustomerStore } from 'store/customer';
import { Customer, CustomerOption } from 'types/customer';

const HolidayForm = ({
  holidayTemplate,
  action,
  closeModal
}: {
  holidayTemplate?: HolidayTemplate | null;
  action: FormActions;
  closeModal: (value: boolean) => void;
}) => {
  const createHolidayTemplate = useAddHolidayTemplate();
  const editHolidayTemplate = useEditHolidayTemplate();
  const { customers } = useCustomerStore.getState();
  const { user: loggedInUser } = useAuthStore.getState();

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

  const getInitialValues = (holidayTemplate: HolidayTemplate) => {
    let newHolidayTemplate: HolidayTemplate = {
      name: '',
      organizationId: loggedInUser?.organization?.masterOrganization ? '' : (loggedInUser?.organization?.id as string)
    };

    if (action === FormActions.EDIT) {
      const { name, organizationId } = holidayTemplate;
      newHolidayTemplate = {
        name: name,
        organizationId: organizationId
      };
    }
    return newHolidayTemplate;
  };

  const formik = useFormik({
    initialValues: getInitialValues(holidayTemplate as HolidayTemplate),
    validationSchema: HolidayFormSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      const formData: HolidayTemplate = {
        name: values.name,
        organizationId: values.organizationId
      };
      if (action == FormActions.ADD) {
        createHolidayTemplate.mutateAsync(formData).then(() => {
          closeModal(false);
        });
      } else {
        editHolidayTemplate.mutateAsync({ id: holidayTemplate?.id as string, payload: formData }).then(() => {
          closeModal(false);
        });
      }
    }
  });

  const { values, errors, touched, isSubmitting, handleSubmit, getFieldProps, setFieldValue } = formik;

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action === FormActions.EDIT ? 'Edit Holiday Template' : 'Add Holiday Template'}</DialogTitle>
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
                      disabled={!loggedInUser?.organization?.masterOrganization || action === FormActions.EDIT}
                      popupIcon={action === FormActions.EDIT ? null : undefined}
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
                  loading={(action == FormActions.EDIT ? editHolidayTemplate.isPending : createHolidayTemplate.isPending) || isSubmitting}
                  loadingPosition="end"
                  type="submit"
                  variant="contained"
                >
                  {action == FormActions.ADD ? 'Add' : 'Update'}
                </LoadingButton>
              </Stack>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
    </>
  );
};

export default HolidayForm;
