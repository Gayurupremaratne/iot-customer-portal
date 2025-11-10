'use client';

import { useEffect, useRef, useState } from 'react';

// NEXT
import { useSearchParams } from 'next/navigation';

// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import AuthWrapper from 'sections/auth/AuthWrapper';
import { useConfirmDeleteAccount } from 'hooks/auth/auth';
import { Box, CircularProgress } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';

const ConfirmDeleteAccountView = () => {
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const token = searchParams.get('token');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState<boolean>(false);
  const { mutateAsync: deleteAccount } = useConfirmDeleteAccount();

  const isProcessing = useRef<boolean>(false);

  useEffect(() => {
    if (!email || !token) {
      setError('Something went wrong, please try again');
    }

    if (email && token && !isProcessing.current) {
      isProcessing.current = true;
      setLoading(true);

      (async () => {
        await deleteAccount({ email, token })
          .then(() => setLoading(false))
          .catch((e) => {
            setError(e?.response?.data?.data?.message?.message);
            setLoading(false);
          });
      })();
    }
  }, [email, token]);

  if (loading) {
    return (
      <Box sx={{ p: 5, height: '35vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <AuthWrapper>
      <Grid container spacing={3}>
        {!error ? (
          <Grid item xs={12} sx={{ textAlign: 'center' }}>
            <Typography variant="h3">Account Deleted</Typography>
            <Typography variant="h5" sx={{ marginTop: 3 }}>
              Your account has been permanently deleted
            </Typography>
          </Grid>
        ) : (
          <Grid item xs={12} md={12} sx={{ textAlign: 'center' }}>
            <Typography variant="h3">Oops...</Typography>
            <Typography variant="h5" sx={{ marginTop: 3 }}>
              {error}
            </Typography>
          </Grid>
        )}
      </Grid>
    </AuthWrapper>
  );
};

export default ConfirmDeleteAccountView;
