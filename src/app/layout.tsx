import type { Metadata } from 'next';
import Favicon from '../../public/assets/images/Metadata/favicon.ico';
import { Ubuntu } from 'next/font/google';

import './globals.css';

// PROJECT IMPORTS
import ProviderWrapper from './ProviderWrapper';

const ubuntu = Ubuntu({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Customer Portal',
  description: 'Customer Portal',
  icons: [{ rel: 'icon', url: Favicon.src }]
};

export default function RootLayout({ children }: { children: React.ReactElement }) {
  return (
    <html lang="en" style={{ '--font-ubuntu': ubuntu.style.fontFamily } as any}>
      <link rel="icon" href="/favicon.ico" sizes="any" />
      <body className={ubuntu.className}>
        <ProviderWrapper>{children}</ProviderWrapper>
      </body>
    </html>
  );
}
