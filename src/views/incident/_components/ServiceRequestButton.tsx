import React, { useState, MouseEvent } from 'react';
import { Button, Stack, CircularProgress } from '@mui/material';
import { AddCircle, Eye } from 'iconsax-react';
import { isMobile } from 'react-device-detect';
import { useTheme } from '@mui/material/styles';
import FormModal from '@components/FormModal';
import ServiceRequestForm from 'sections/service-request/ServiceRequestForm';
import { FormActions } from 'types/common';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';

interface ServiceRequestButtonProps {
  serviceRequestId?: string | null;
  status: string;
  incidentId: string;
  defaultUnitId?: number[];
  incidentHostName?: string;
  onNavigate?: (serviceRequestId: string) => void;
  onCreateSuccess?: () => void;
}

const ServiceRequestButton: React.FC<ServiceRequestButtonProps> = ({
  serviceRequestId,
  incidentId,
  defaultUnitId,
  incidentHostName,
  onNavigate,
  onCreateSuccess
}) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const [serviceRequestModal, setServiceRequestModal] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleCloseModal = async (e?: any) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setIsLoading(true);
    try {
      setServiceRequestModal(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QueryKeys.SINGLE_INCIDENT, incidentId] }),
        queryClient.invalidateQueries({ queryKey: [QueryKeys.NEXT_STATUS, incidentId] })
      ]);
      if (onCreateSuccess) {
        onCreateSuccess();
      }
    } catch (error) {
      console.error('Error updating service request:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleButtonClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setServiceRequestModal(true);
  };

  if (serviceRequestId) {
    return (
      <Button
        variant="outlined"
        color="primary"
        size="small"
        fullWidth={isMobile}
        onClick={(e: MouseEvent<HTMLButtonElement>) => {
          e.stopPropagation();
          onNavigate?.(serviceRequestId);
        }}
        startIcon={<Eye />}
        sx={{
          px: { xs: 2, sm: 1.5 },
          textTransform: 'none',
          minHeight: { xs: 35, sm: 32 },
          minWidth: { xs: '100%', sm: 'auto' },
          maxWidth: { sm: '200px' },
          fontSize: { xs: '12px', sm: '14px' }
        }}
      >
        View Service Request
      </Button>
    );
  }

  return (
    <>
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
        onClick={(e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <span onClick={(e) => e.stopPropagation()}>
          <Button
            variant="contained"
            color="primary"
            size="small"
            fullWidth={isMobile}
            onClick={handleButtonClick}
            startIcon={<AddCircle />}
            disabled={isLoading}
            sx={{
              px: { xs: 2, sm: 1.5 },
              textTransform: 'none',
              minHeight: { xs: 35, sm: 32 },
              minWidth: { xs: '100%', sm: 'auto' },
              maxWidth: { sm: '200px' },
              fontSize: { xs: '12px', sm: '14px' },
              '&:hover': {
                bgcolor: 'primary.dark'
              },
              '&.Mui-disabled': {
                bgcolor: theme.palette.mode === 'dark' ? 'grey.700' : 'grey.200',
                color: theme.palette.mode === 'dark' ? 'grey.500' : 'grey.400'
              }
            }}
          >
            Create Service Request
          </Button>
        </span>
        {isLoading && <CircularProgress size={24} />}
      </Stack>

      <FormModal loading={false} modalToggler={setServiceRequestModal} open={serviceRequestModal} closeOnBackDropClick={false}>
        <ServiceRequestForm
          action={FormActions.ADD}
          closeModal={handleCloseModal}
          incidentId={incidentId}
          defaultUnitId={defaultUnitId}
          incidentHostName={incidentHostName}
        />
      </FormModal>
    </>
  );
};

export default ServiceRequestButton;
