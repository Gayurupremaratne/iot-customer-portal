'use client';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import AuthWrapper from 'sections/auth/AuthWrapper';
import { Stack } from '@mui/material';
import AuthDeleteAccount from 'sections/auth/auth-forms/AuthDeleteAccount';

const DeleteAccountView = () => {
  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Stack alignItems="baseline" direction="row" justifyContent="space-between" sx={{ mb: { xs: -0.5, sm: 0.5 } }}>
            <Typography variant="h3">Tekman Delete Account</Typography>
          </Stack>
        </Grid>
        <Grid item xs={12}>
          <AuthDeleteAccount />
        </Grid>
      </Grid>
    </AuthWrapper>
  );
};

export default DeleteAccountView;
