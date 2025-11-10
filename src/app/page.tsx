'use client';

import { useRouter } from 'next/navigation';

const Landing = () => {
  const router = useRouter();
  router.push('/login');
  return;
};

export default Landing;
