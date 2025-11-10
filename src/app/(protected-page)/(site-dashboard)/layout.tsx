'use client';

import SiteDashboardLayout from 'layout/SiteDashboardLayout';
import { useParams } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from 'store/auth';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const setSiteId = useAuthStore((s) => s.setSite);

  useEffect(() => {
    setSiteId(id ?? null);
    return () => setSiteId(null);
  }, [id, setSiteId]);

  return <SiteDashboardLayout>{children}</SiteDashboardLayout>;
}
