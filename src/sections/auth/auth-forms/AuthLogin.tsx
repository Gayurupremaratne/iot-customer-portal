'use client';
import { SyntheticEvent, useEffect, useState } from 'react';
// NEXT
import Image from 'next/image';
import { useRouter } from 'next/navigation';
// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import InputLabel from '@mui/material/InputLabel';
import Typography from '@mui/material/Typography';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import FormHelperText from '@mui/material/FormHelperText';
import { Link } from '@mui/material';
// THIRD - PARTY
import * as Yup from 'yup';
import { Form, FormikProvider, useFormik } from 'formik';
import { Eye, EyeSlash, Apple } from 'iconsax-react';
// PROJECT IMPORTS
import IconButton from 'components/@extended/IconButton';
import AnimateButton from 'components/@extended/AnimateButton';
import AuthDivider from '../AuthDivider';
import AuthSocButton from '../AuthSocButton';
import { useLogin, useSocialLogin } from 'hooks/auth/auth';
import { SocialLogin } from 'types/auth';
// ASSETS
const imgMicrosoft = '/assets/images/auth/microsoft.svg';
const imgGoogle = '/assets/images/auth/google.svg';
interface AuthLoginProps {
  isCheckMail?: boolean;
  checkMailData?: {
    email?: string;
    token?: string;
  };
}
const AuthLogin = ({ isCheckMail, checkMailData }: AuthLoginProps) => {
  const { isSuccess, mutateAsync: login } = useLogin();
  const { isSuccess: socialLoginSuccess, mutateAsync: socialLogin, isError } = useSocialLogin();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };
  const handleMouseDownPassword = (event: SyntheticEvent) => {
    event.preventDefault();
  };
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
      submit: null
    },
    validationSchema: Yup.object().shape({
      email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
      password: isCheckMail
        ? Yup.string()
            .max(255)
            .required('Password is required')
            .matches(/[0-9]/, 'Password must contain at least 1 number')
            .matches(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain special character')
            .matches(/[A-Z]/, 'Password must contain at least 1 uppercase letter')
            .matches(/[a-z]/, 'Password must contain at least 1 lowercase letter')
        : Yup.string().max(255).required('Password is required')
    }),
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const formData = {
        email: values.email,
        password: values.password,
        token: isCheckMail ? checkMailData?.token : undefined
      };
      await login(formData);
      setSubmitting(false);
    }
  });
  useEffect(() => {
    if ((isSuccess || socialLoginSuccess) && !isError) {
      setLoading(false);
      router.replace('/site-summary');
    }
  }, [isSuccess]);
  useEffect(() => {
    if (isError) {
      setLoading(false);
    }
  }, [isError]);
  useEffect(() => {
    if (isCheckMail) {
      formik.setFieldValue('email', checkMailData?.email);
    }
  }, [isCheckMail]);
  const gotoSocialLogin = async (type: SocialLogin) => {
    setLoading(true);
    await socialLogin({ provider: type, token: isCheckMail ? checkMailData?.token : undefined });
  };
  const { errors, touched, handleSubmit, isSubmitting, handleBlur, handleChange, values } = formik;
  return (
    <FormikProvider value={formik}>
      <Form noValidate onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="email-login">Email Address</InputLabel>
              <OutlinedInput
                inputProps={{
                  tabIndex: 1
                }}
                error={Boolean(touched.email && errors.email)}
                fullWidth
                id="email-login"
                name="email"
                onBlur={handleBlur}
                onChange={handleChange}
                placeholder="Enter email address"
                type="email"
                value={values.email}
                disabled={isCheckMail ?? false}
              />
              {touched.email && errors.email && (
                <FormHelperText error id="standard-weight-helper-text-email-login">
                  {errors.email}
                </FormHelperText>
              )}
            </Stack>
          </Grid>
          <Grid item xs={12}>
            <Stack spacing={1}>
              <InputLabel htmlFor="password-login">{isCheckMail ? 'New Password' : 'Password'}</InputLabel>
              <OutlinedInput
                inputProps={{
                  tabIndex: 2
                }}
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton
                      tabIndex={-1}
                      aria-label="toggle password visibility"
                      color="secondary"
                      edge="end"
                      onClick={handleClickShowPassword}
                      onMouseDown={handleMouseDownPassword}
                    >
                      {showPassword ? <Eye /> : <EyeSlash />}
                    </IconButton>
                  </InputAdornment>
                }
                error={Boolean(touched.password && errors.password)}
                fullWidth
                id="-password-login"
                name="password"
                onBlur={handleBlur}
                onChange={handleChange}
                placeholder={isCheckMail ? 'Enter New Password' : 'Password'}
                type={showPassword ? 'text' : 'password'}
                value={values.password}
              />
              {touched.password && errors.password && (
                <FormHelperText error id="standard-weight-helper-text-password-login">
                  {errors.password}
                </FormHelperText>
              )}
            </Stack>
          </Grid>
          {!isCheckMail && (
            <Grid item xs={12} sx={{ mt: -1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Link variant="h6" component={Link} href={'/forgot-password'} color="text.primary" tabIndex={4}>
                  Forgot Password?
                </Link>
              </Stack>
            </Grid>
          )}
          {errors.submit && (
            <Grid item xs={12}>
              <FormHelperText error>{errors.submit}</FormHelperText>
            </Grid>
          )}
          <Grid item xs={12}>
            {/* if login button is disabled then add a tab index of 3 to the button so that it can be focused */}
            <AnimateButton
              tabIndex={
                values.password === '' ||
                values.email === '' ||
                Boolean(errors.password) ||
                Boolean(errors.email) ||
                isSubmitting ||
                loading
                  ? 3
                  : undefined
              }
            >
              <Button
                tabIndex={3}
                color="primary"
                disabled={
                  values.password === '' ||
                  values.email === '' ||
                  Boolean(errors.password) ||
                  Boolean(errors.email) ||
                  isSubmitting ||
                  loading
                }
                disableElevation
                fullWidth
                size="large"
                type="submit"
                variant="contained"
              >
                {isCheckMail ? 'Create Account' : 'Login'}
              </Button>
            </AnimateButton>
          </Grid>

          <Grid item xs={12}>
            <AuthDivider>
              <Typography variant="body1">OR</Typography>
            </AuthDivider>
          </Grid>
          <Grid item xs={12}>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <AuthSocButton onClick={() => gotoSocialLogin(SocialLogin.GOOGLE)} disabled={isSubmitting || loading} disableElevation>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Image src={imgGoogle} alt="Twitter" width={16} height={16} />
                    <Typography>Sign In with Google</Typography>
                  </Stack>
                </AuthSocButton>
              </Grid>
              <Grid item xs={12}>
                <AuthSocButton onClick={() => gotoSocialLogin(SocialLogin.MICROSOFT)} disabled={isSubmitting || loading} disableElevation>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Image src={imgMicrosoft} alt="Google" width={16} height={16} />
                    <Typography>Sign In with Microsoft</Typography>
                  </Stack>
                </AuthSocButton>
              </Grid>
              <Grid item xs={12}>
                <AuthSocButton onClick={() => gotoSocialLogin(SocialLogin.APPLE)} disabled={isSubmitting || loading} disableElevation>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Apple />
                    <Typography>Sign In with Apple</Typography>
                  </Stack>
                </AuthSocButton>
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Form>
    </FormikProvider>
  );
};
export default AuthLogin;
