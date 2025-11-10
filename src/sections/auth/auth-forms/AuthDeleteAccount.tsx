'use client';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormHelperText from '@mui/material/FormHelperText';

// THIRD - PARTY
import * as Yup from 'yup';
import { Formik } from 'formik';

// PROJECT IMPORTS
import AnimateButton from 'components/@extended/AnimateButton';
import { useDeleteAccount } from 'hooks/auth/auth';

const AuthDeleteAccount = () => {
  const { mutateAsync: DeleteAccount } = useDeleteAccount();

  return (
    <Formik
      initialValues={{
        email: '',
        submit: null
      }}
      onSubmit={async (values, { setErrors, setStatus, setSubmitting, resetForm }) => {
        try {
          await DeleteAccount(
            { email: values.email },
            {
              onSuccess: () => {
                setStatus({ success: true });
                setSubmitting(false);
                resetForm();
              },
              onError: (error: any) => {
                setErrors({ submit: error.message });
                setSubmitting(false);
              }
            }
          );
        } catch (err: any) {
          setStatus({ success: false });
          setErrors({ submit: err.message });
          setSubmitting(false);
        }
      }}
      validationSchema={Yup.object().shape({
        email: Yup.string().email('Must be a valid email').max(255).required('Email is required')
      })}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="email-forgot">Email Address</InputLabel>
                <OutlinedInput
                  error={Boolean(touched.email && errors.email)}
                  fullWidth
                  id="email-forgot"
                  inputProps={{}}
                  name="email"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  type="email"
                  value={values.email}
                />
                {touched.email && errors.email && (
                  <FormHelperText error id="helper-text-email-forgot">
                    {errors.email}
                  </FormHelperText>
                )}
              </Stack>
            </Grid>
            {errors.submit && (
              <Grid item xs={12}>
                <FormHelperText error>{errors.submit}</FormHelperText>
              </Grid>
            )}
            <Grid item sx={{ mb: -2 }} xs={12}>
              <Typography variant="caption">
                Please Note: By confirming your account deletion via email, personal information (e.g., name, email, account preferences)
                and other associated data will be permanently deleted.
              </Typography>
            </Grid>
            <Grid item sx={{ mb: -2 }} xs={12}>
              <Typography variant="caption">Do not forgot to check SPAM folder.</Typography>
            </Grid>
            <Grid item xs={12}>
              <AnimateButton>
                <Button color="primary" disabled={isSubmitting} disableElevation fullWidth size="large" type="submit" variant="contained">
                  Send Delete Account Email
                </Button>
              </AnimateButton>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );
};

export default AuthDeleteAccount;
