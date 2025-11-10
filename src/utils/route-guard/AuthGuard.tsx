'use client';

import { useEffect } from 'react';

// NEXT
import { useRouter } from 'next/navigation';

// PROJECT IMPORTS
import Loader from 'components/Loader';

// TYPES
import { GuardProps } from 'types/auth';
import { useAuthStore } from 'store/auth';
import { useRefresh } from 'hooks/auth/auth';

// ==============================|| AUTH GUARD ||============================== //

const AuthGuard = ({ children }: GuardProps) => {
  const { user, isAuthenticated } = useAuthStore();
  const { mutateAsync: refreshToken, isPending } = useRefresh();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }

    if (isAuthenticated && !user) {
      (async () => await refreshToken())();
    }
  }, [isAuthenticated]);

  if (isPending || !user) {
    return <Loader />;
  }

  return <>{children}</>;
};

export default AuthGuard;
