'use client';

// NEXT
import { useRouter } from 'next/navigation';

// PROJECT IMPORTS
import Loader from 'components/Loader';

// TYPES
import { GuardProps } from 'types/auth';
import { useAuthStore } from 'store/auth';
import { useRefresh } from 'hooks/auth/auth';
import { useEffect } from 'react';

// ==============================|| GUEST GUARD ||============================== //

const GuestGuard = ({ children }: GuardProps) => {
  const { user, isAuthenticated } = useAuthStore();
  const { mutateAsync: refreshToken, isPending } = useRefresh();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated && user) {
      router.replace('/site-summary');
    }

    if (isAuthenticated && !user) {
      (async () => await refreshToken())();
    }
  }, [isAuthenticated, user]);

  if (isPending || user) {
    return <Loader />;
  }

  return <>{children}</>;
};

export default GuestGuard;
