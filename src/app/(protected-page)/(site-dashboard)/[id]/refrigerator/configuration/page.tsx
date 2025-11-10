'use client';

import { Alert } from '@mui/material';
import { useRefrigeratorConfiguration } from 'hooks/refridgerator/refrigerator';
import ConfigurationForm from 'views/refriegrator/ConfigurationForm';
import { useParams } from 'next/navigation';

const RefridegeratorConfiguration = () => {
  const { id: hostName } = useParams();
  const { data: ConfigData, isLoading } = useRefrigeratorConfiguration(hostName.toString());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {!isLoading && !ConfigData && (
        <Alert
          severity="error"
          sx={{
            width: '100%',
            marginBottom: 2
          }}
        >
          Configurations need to be set before using the system. Please configure the settings below.
        </Alert>
      )}
      {!isLoading && ConfigData && (
        <Alert
          severity="success"
          sx={{
            width: '100%',
            marginBottom: 2
          }}
        >
          Site has been successfully commissioned. All configurations are properly set.
        </Alert>
      )}
      <ConfigurationForm />
    </div>
  );
};

export default RefridegeratorConfiguration;
