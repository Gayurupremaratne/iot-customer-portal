'use client';

import Loader from 'components/Loader';
import { useSocialLoginCallback } from 'hooks/auth/auth';
import { useRouter, useSearchParams } from 'next/navigation';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useRef } from 'react';

const SocialLoginCallback = () => {
  const isProcessing = useRef<boolean>(false);
  const { mutateAsync: socialAuthCallback } = useSocialLoginCallback();

  const searchParams = useSearchParams();
  const code = searchParams.get('code');
  const error = searchParams.get('error_description');
  const router = useRouter();

  useEffect(() => {
    if (!code || code.length === 0) {
      localStorage.removeItem('verifier');
      return router.replace('/');
    }

    if (!isProcessing.current) {
      isProcessing.current = true;

      (async () => {
        try {
          await socialAuthCallback(code as string);
        } catch (error) {
          console.error('Error occurred during social authentication:', error);
        }
      })();
    }
  }, [code]);

  useEffect(() => {
    if (!isProcessing.current) {
      isProcessing.current = true;
      if (error) {
        const message = 'You are not allowed to perform this action';
        if (error.includes(message)) {
          enqueueSnackbar(message, { variant: 'error' });
        } else {
          enqueueSnackbar('Something went wrong!', { variant: 'error' });
        }
      }
    }
  }, [error]);

  return <Loader />;
};

export default SocialLoginCallback;
