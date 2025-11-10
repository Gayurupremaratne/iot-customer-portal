import React, { useCallback, useEffect, useState } from 'react';
import { Select, MenuItem, ListItemText, Typography, SelectChangeEvent, Stack, CircularProgress } from '@mui/material';
import { PRIORITIES, PriorityOption } from '../constants/priorities';
import { useUpdateIncidentPriority } from 'hooks/incident/incident';
import { PaletteColor, useTheme } from '@mui/material/styles';
import { enqueueSnackbar } from 'notistack';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';

interface PriorityProps {
  currentPriority: PriorityOption;
  incidentId: string;
  readOnly?: boolean;
}

const Priority = ({ currentPriority, incidentId, readOnly = false }: PriorityProps) => {
  const theme = useTheme();
  const queryClient = useQueryClient();
  const { mutateAsync: updatePriority } = useUpdateIncidentPriority(incidentId);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<PriorityOption>(currentPriority);

  useEffect(() => {
    setSelectedPriority(currentPriority);
  }, [currentPriority]);

  const handlePriorityChange = useCallback(
    async (event: SelectChangeEvent<string>) => {
      const newPriorityValue = event.target.value;
      if (!newPriorityValue) {
        return;
      }

      const newPriority = PRIORITIES.find((p) => p.value === newPriorityValue);
      if (!newPriority) {
        return;
      }

      setIsUpdating(true);
      try {
        setSelectedPriority(newPriority);
        await updatePriority(newPriorityValue);
        await queryClient.invalidateQueries({ queryKey: [QueryKeys.INCIDENT, incidentId] });
        enqueueSnackbar('Priority updated successfully', { variant: 'success' });
      } catch (error) {
        setSelectedPriority(currentPriority);
        enqueueSnackbar('Failed to update priority', { variant: 'error' });
      } finally {
        setIsUpdating(false);
      }
    },
    [updatePriority, queryClient, incidentId, currentPriority]
  );

  const priorityColor =
    selectedPriority.color === 'default' ? theme.palette.text.primary : (theme.palette[selectedPriority.color] as PaletteColor).main;

  const selectComponent = (
    <Select
      value={selectedPriority.value}
      onChange={handlePriorityChange}
      disabled={readOnly || isUpdating}
      sx={{
        width: '195px',
        height: '47px',
        '& .MuiOutlinedInput-input': {
          color: priorityColor
        },
        '& .MuiOutlinedInput-root': {
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: priorityColor
          }
        },
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: priorityColor
        }
      }}
      renderValue={() => <Typography sx={{ color: priorityColor }}>{selectedPriority.label}</Typography>}
    >
      {PRIORITIES.map((option) => {
        const optionColor = option.color === 'default' ? theme.palette.text.primary : (theme.palette[option.color] as PaletteColor).main;

        return (
          <MenuItem key={option.value} value={option.value}>
            <ListItemText
              primary={option.label}
              sx={{
                '& .MuiTypography-root': {
                  color: optionColor
                }
              }}
            />
          </MenuItem>
        );
      })}
    </Select>
  );

  return (
    <Stack direction="row" spacing={2} alignItems="center">
      {selectComponent}
      {isUpdating && <CircularProgress size={24} />}
    </Stack>
  );
};

export default Priority;
