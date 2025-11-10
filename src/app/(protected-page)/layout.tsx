import AuthGuard from 'utils/route-guard/AuthGuard';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthGuard>{children}</AuthGuard>
    </>
  );
}
