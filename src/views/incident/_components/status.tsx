import React, { useCallback, useEffect, useState } from 'react';
import { Select, MenuItem, ListItemText, Typography, SelectChangeEvent, Stack, CircularProgress } from '@mui/material';
import { useGetNextStatus, useUpdateIncidentStatus, useCreateIncidentComment } from 'hooks/incident/incident';
import { enqueueSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';
import { getStatusConfig, StatusType } from '../constants/status';
import StatusCommentModal from './StatusCommentModal';

interface StatusProps {
  currentStatus: StatusType;
  incidentId: string;
  readOnly?: boolean;
}

const COMMENT_REQUIRED_STATUSES = ['REJECT', 'CUSTOMER_VALIDATION_COMPLETE', 'CUSTOMER_PROTECTION_ACTION_COMPLETE'] as const;

const Status: React.FC<StatusProps> = ({ currentStatus, incidentId, readOnly = false }) => {
  const queryClient = useQueryClient();
  const { data: nextStatusResponse, isLoading: isLoadingNext, refetch: refetchNextStatus } = useGetNextStatus(incidentId);
  const updateStatusMutation = useUpdateIncidentStatus(incidentId);
  const createCommentMutation = useCreateIncidentComment(incidentId);

  const [selectedStatus, setSelectedStatus] = useState<StatusType>(currentStatus);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);

  useEffect(() => {
    if (currentStatus !== selectedStatus && !isUpdating) {
      setSelectedStatus(currentStatus);
    }
  }, [currentStatus, isUpdating]);

  const statusConfig = getStatusConfig(selectedStatus);

  const statusOptions =
    nextStatusResponse?.data?.data?.map((status: StatusType) => ({
      value: status,
      label: getStatusConfig(status).label
    })) || [];

  const handleStatusUpdate = async (newStatus: StatusType, comment?: string) => {
    setIsUpdating(true);
    try {
      if (comment) {
        await createCommentMutation.mutateAsync({
          comment,
          attachments: []
        });
      }

      await updateStatusMutation.mutateAsync(newStatus);

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [QueryKeys.NEXT_STATUS, incidentId] }),
        queryClient.invalidateQueries({ queryKey: [QueryKeys.SINGLE_INCIDENT, incidentId] })
      ]);

      await refetchNextStatus();

      setShowCommentModal(false);
      enqueueSnackbar('Status updated successfully', { variant: 'success' });
    } catch (error) {
      console.error('Error updating status:', error);
      setSelectedStatus(currentStatus);
      enqueueSnackbar('Failed to update status', { variant: 'error' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusChange = useCallback(
    (event: SelectChangeEvent<string>) => {
      const newStatus = event.target.value as StatusType;
      if (!newStatus) {
        return;
      }

      if (COMMENT_REQUIRED_STATUSES.includes(newStatus as any)) {
        setSelectedStatus(newStatus);
        setShowCommentModal(true);
        return;
      }

      handleStatusUpdate(newStatus);
    },
    [currentStatus, handleStatusUpdate]
  );

  const handleAddComment = async (comment: string) => {
    await handleStatusUpdate(selectedStatus, comment);
  };

  const handleModalClose = () => {
    setShowCommentModal(false);
    setSelectedStatus(currentStatus);
  };

  const styles = {
    select: {
      width: '195px',
      height: '47px',
      '& .MuiOutlinedInput-input': {
        color: 'white',
        fontWeight: 600,
        py: 1.5,
        '-webkit-text-fill-color': 'white',
        backgroundColor: `${statusConfig.color}80 !important`
      },
      '& .MuiOutlinedInput-root': {
        bgcolor: `${statusConfig.color}80 !important`,
        borderColor: 'transparent',
        '&:hover, &.Mui-focused': {
          bgcolor: `${statusConfig.color}80 !important`,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.5)',
            borderWidth: '1px'
          }
        },
        '&.Mui-disabled': {
          '-webkit-text-fill-color': 'white'
        }
      },
      '& .MuiSelect-icon': {
        color: 'white'
      }
    },
    menuItem: (bgColor: string, color: string) => ({
      bgcolor: bgColor,
      '&:hover, &.Mui-selected': {
        bgcolor: `${bgColor} !important`,
        '& .MuiTypography-root': {
          color,
          fontWeight: 600
        }
      }
    }),
    listItemText: (color: string) => ({
      '& .MuiTypography-root': {
        color,
        fontWeight: 500
      }
    })
  };

  return (
    <>
      <Stack direction="row" spacing={2} alignItems="center">
        <Select
          value={selectedStatus}
          onChange={handleStatusChange}
          disabled={readOnly || isLoadingNext || isUpdating || !statusOptions.length}
          sx={styles.select}
          renderValue={() => <Typography sx={{ color: 'white', fontWeight: 600 }}>{statusConfig.label}</Typography>}
          MenuProps={{
            PaperProps: {
              sx: {
                mt: 1,
                boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.15)',
                '& .MuiMenuItem-root': {
                  padding: '8px 16px',
                  bgcolor: 'background.paper'
                }
              }
            }
          }}
        >
          {statusOptions.map(({ value, label }: any) => {
            const optionConfig = getStatusConfig(value);
            return (
              <MenuItem key={value} value={value} sx={styles.menuItem(optionConfig.bgColor, optionConfig.color)}>
                <ListItemText primary={label} sx={styles.listItemText(optionConfig.color)} />
              </MenuItem>
            );
          })}
        </Select>
        {(isUpdating || isLoadingNext) && <CircularProgress size={24} />}
      </Stack>

      <StatusCommentModal
        open={showCommentModal}
        onClose={handleModalClose}
        status={selectedStatus}
        onAddComment={handleAddComment}
        isLoading={isUpdating || createCommentMutation.isPending}
      />
    </>
  );
};

export default Status;
