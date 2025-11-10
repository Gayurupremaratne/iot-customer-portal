'use client';

// NEXT
import Image from 'next/image';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import Logo from 'components/logo';
import AuthSocButton from 'sections/auth/AuthSocButton';
import AuthDivider from 'sections/auth/AuthDivider';
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthLogin from 'sections/auth/auth-forms/AuthLogin';
import Link from '@mui/material/Link';
import { useAuthStore } from 'store/auth';

// ASSETS
const imgFacebook = '/assets/images/auth/facebook.svg';
const imgTwitter = '/assets/images/auth/twitter.svg';
const imgGoogle = '/assets/images/auth/google.svg';

// ================================|| LOGIN ||================================ //

const LoginPage = () => {
  const { user } = useAuthStore();

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid item sx={{ textAlign: 'center' }} xs={12}>
          <Logo />
        </Grid>
        <Grid item xs={12}>
          <Grid container spacing={1}>
            <Grid item xs={12}>
              <AuthSocButton>
                <Stack alignItems="center" direction="row" spacing={1}>
                  <Image alt="Facebook" height={16} src={imgFacebook} width={16} />
                  <Typography>Sign In with Facebook</Typography>
                </Stack>
              </AuthSocButton>
            </Grid>
            <Grid item xs={12}>
              <AuthSocButton>
                <Stack alignItems="center" direction="row" spacing={1}>
                  <Image alt="Twitter" height={16} src={imgTwitter} width={16} />
                  <Typography>Sign In with Twitter</Typography>
                </Stack>
              </AuthSocButton>
            </Grid>
            <Grid item xs={12}>
              <AuthSocButton>
                <Stack alignItems="center" direction="row" spacing={1}>
                  <Image alt="Google" height={16} src={imgGoogle} width={16} />
                  <Typography>Sign In with Google</Typography>
                </Stack>
              </AuthSocButton>
            </Grid>
          </Grid>
        </Grid>
        <Grid item xs={12}>
          <AuthDivider>
            <Typography variant="body1">OR</Typography>
          </AuthDivider>
        </Grid>
        <Grid item xs={12}>
          <Stack alignItems="baseline" direction="row" justifyContent="space-between" sx={{ mb: { xs: -0.5, sm: 0.5 } }}>
            <Typography variant="h3">Login</Typography>
            <Typography
              color="primary"
              component={Link}
              href={user ? '/auth/register' : '/register'}
              sx={{ textDecoration: 'none' }}
              variant="body1"
            >
              Don&apos;t have an account?
            </Typography>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <AuthLogin />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
};

export default LoginPage;
