// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { HttpStatusCode } from 'axios';
import { useCheckToken } from 'hooks/auth/auth';
import { useEffect } from 'react';

// PROJECT IMPORTS
import AuthWrapper from 'sections/auth/AuthWrapper';
import AuthResetPassword from 'sections/auth/auth-forms/AuthResetPassword';

// ================================|| RESET PASSWORD ||================================ //

interface ResetPasswordPageProps {
  token: string;
  email: string;
}

const ResetPasswordPage = ({ token, email }: ResetPasswordPageProps) => {
  // check token validation from token
  const { mutateAsync: CheckToken, error } = useCheckToken();

  useEffect(() => {
    if (token) {
      CheckToken({ token });
    }
  }, []);

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        {error ? (
          <>
            <Grid item xs={12} sx={{ textAlign: 'center' }}>
              {error.status === HttpStatusCode.BadRequest ? (
                <Typography variant="h3">{error?.response?.data?.data?.message?.message}</Typography>
              ) : (
                <Typography variant="h3">Token Invalid</Typography>
              )}
            </Grid>
          </>
        ) : (
          <>
            <Grid item xs={12}>
              <Stack spacing={1} sx={{ mb: { xs: -0.5, sm: 0.5 } }}>
                <Typography variant="h3">Reset Password</Typography>
                <Typography color="secondary">Please enter your new password</Typography>
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <AuthResetPassword token={token} email={email} />
            </Grid>
          </>
        )}
      </Grid>
    </AuthWrapper>
  );
};

export default ResetPasswordPage;
