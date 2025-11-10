'use client';

import { useEffect, useRef } from 'react';

// NEXT
import { useSearchParams, useRouter } from 'next/navigation';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import AuthWrapper from 'sections/auth/AuthWrapper';

import AuthLogin from 'sections/auth/auth-forms/AuthLogin';

// ================================|| CHECK MAIL ||================================ //

const ConfirmMail = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isProcessing = useRef<boolean>(false);
  const email = searchParams.get('email');
  const token = searchParams.get('token');

  useEffect(() => {
    if (!email) {
      router.replace('/');
    }

    if (!isProcessing.current) {
      isProcessing.current = true;
    }
  }, [email]);

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        <Grid item xs={12} sx={{ textAlign: 'center' }}>
          <Typography variant="h3">You{"'"}re Almost There</Typography>
          <Typography variant="h5" sx={{ marginTop: 3 }}>
            Please verify your account by setting a password or using a social login
          </Typography>
        </Grid>
        <Grid item xs={12}>
          {email && token && <AuthLogin isCheckMail={true} checkMailData={{ email: email, token: token }} />}
        </Grid>
      </Grid>
    </AuthWrapper>
  );
};

export default ConfirmMail;
