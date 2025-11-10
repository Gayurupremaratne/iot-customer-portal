'use client';
// PROJECT IMPORTS
import { useSearchParams } from 'next/navigation';
import ResetPassword from 'views/auth/auth1/ResetPassword';

// ================================|| FORGOT PASSWORD ||================================ //

const ResetPasswordPage = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const email = searchParams.get('email');

  return <ResetPassword token={token || ''} email={email || ''} />;
};

export default ResetPasswordPage;
