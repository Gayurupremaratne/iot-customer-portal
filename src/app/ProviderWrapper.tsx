'use client';

import { ReactElement } from 'react';

// PROJECT IMPORT
import ThemeCustomization from 'themes';
import { ConfigProvider } from 'contexts/ConfigContext';
import RTLLayout from 'components/RTLLayout';
import Locales from 'components/Locales';
import ScrollTop from 'components/ScrollTop';
import Providers from '../utils/provider';

import Notistack from 'components/third-party/Notistack';
import Snackbar from 'components/@extended/Snackbar';
import { ToastContainer } from 'react-toastify';

const ProviderWrapper = ({ children }: { children: ReactElement }) => {
  return (
    <Providers>
      <ConfigProvider>
        <ThemeCustomization>
          <RTLLayout>
            <Locales>
              <ScrollTop>
                <Notistack>
                  <Snackbar />
                  <ToastContainer />
                  {children}
                </Notistack>
              </ScrollTop>
            </Locales>
          </RTLLayout>
        </ThemeCustomization>
      </ConfigProvider>
    </Providers>
  );
};

export default ProviderWrapper;
