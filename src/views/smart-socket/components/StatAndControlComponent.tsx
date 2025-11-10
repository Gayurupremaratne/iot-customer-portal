'use client';

// import FormModal from '@components/FormModal';
import { Button, Stack, Typography, useTheme, Card, FormControl, TextField, CircularProgress } from '@mui/material';
import Autocomplete from '@mui/material/Autocomplete';
import { useTableFilters } from 'hooks/useTableFilters';
import { Flash, Clock, RefreshCircle } from 'iconsax-react';
import { useRef, useState } from 'react';
import { DropDownProps } from 'types/common';
import { MultipleSmartSocketDownlinksParams, SmartSocketType } from 'types/smart-socket';
import { useGetSmartSocketTypes, useSendMultipleDownlinks } from 'hooks/smart-socket/smart-socket';
import { SMART_SOCKET_COMMANDS } from '../constants/downlink-commands';
import AlertAllDowlinkConfirmation from '@components/AlertAllDowlinkConfirmation';
import { ColorProps } from 'types/extended';
// import AddSocketForm from 'sections/smart-socket/form/add-socket-form';
// import { FormActions } from 'types/common';

interface StatAndControlComponentProps {
  activeDevices: number;
  scheduledDevices: number;
  applicationId: string;
}

export const StatAndControlComponent = ({ activeDevices, scheduledDevices, applicationId }: StatAndControlComponentProps) => {
  const theme = useTheme();
  const sendMultipleDownlinks = useSendMultipleDownlinks();
  const { filters, updateFilters } = useTableFilters('smart-socket');
  // const [addSocketModal, setAddSocketModal] = useState<boolean>(false);
  const [showCommandModal, setShowCommandModal] = useState<boolean>(false);
  const [currentCommand, setCurrentCommand] = useState<string | null>(null);
  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { isLoading: loadingDeviceTypes, data: deviceTypesList } = useGetSmartSocketTypes();

  const getDeviceTypes = () => {
    if (deviceTypesList && deviceTypesList?.length > 0) {
      const deviceTypes = deviceTypesList.map((data: SmartSocketType) => {
        return {
          value: data.id,
          label: data.name
        };
      });
      return deviceTypes as DropDownProps[];
    }
    return [];
  };

  const handleCommand = (command: string) => {
    setCurrentCommand(command);
    setShowCommandModal(true);
  };

  // Command configurations
  const commandConfigs = {
    [SMART_SOCKET_COMMANDS.TURN_ON]: {
      icon: <Flash size={16} />,
      headerText: 'Are you sure you want to turn all ON?',
      primaryBtnText: 'All ON',
      action: () => {
        setShowCommandModal(false);
        setCurrentCommand(null);
      },
      avatarColor: 'success',
      buttonColor: 'success'
    },
    [SMART_SOCKET_COMMANDS.TURN_OFF]: {
      icon: <Flash size={16} />,
      headerText: 'Are you sure you want to turn all OFF?',
      primaryBtnText: 'All OFF',
      action: () => {
        setShowCommandModal(false);
        setCurrentCommand(null);
      },
      avatarColor: 'error',
      buttonColor: 'error'
    },
    [SMART_SOCKET_COMMANDS.REBOOT]: {
      icon: <RefreshCircle size={16} />,
      headerText: 'Are you sure you want to REBOOT all?',
      primaryBtnText: 'Reboot',
      action: () => {
        setShowCommandModal(false);
        setCurrentCommand(null);
      },
      avatarColor: 'warning',
      buttonColor: 'warning'
    }
  };

  const handleAllDownlinks = (command: string) => {
    const payload: MultipleSmartSocketDownlinksParams = {
      applicationId: applicationId,
      command: command
    };
    sendMultipleDownlinks.mutate({ payload });
    updateFilters({ isSending: true });
    if (toggleTimerRef.current) {
      clearTimeout(toggleTimerRef.current);
    }
    toggleTimerRef.current = setTimeout(() => {
      updateFilters({ isSending: false });
    }, 60_000);
    setShowCommandModal(false);
    setCurrentCommand(null);
  };

  // Close modal
  const closeCommandModal = () => {
    setShowCommandModal(false);
    setCurrentCommand(null);
  };

  return (
    <Card
      sx={{
        bgcolor: theme.palette.background.paper,
        borderRadius: 1,
        p: 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: 60,
        border: `1px solid ${theme.palette.divider}`
      }}
    >
      {/* Left Section - Status Indicators */}
      <Stack direction="row" spacing={3} alignItems="center">
        {/* Active Devices */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Flash size={20} color={theme.palette.success.main} />
          <Typography variant="h6" sx={{ color: theme.palette.success.main, fontWeight: 600 }}>
            {activeDevices}
          </Typography>
          <Typography variant="body1" sx={{ color: theme.palette.text.secondary }}>
            active
          </Typography>
        </Stack>

        {/* Scheduled Devices */}
        <Stack direction="row" spacing={1} alignItems="center">
          <Clock size={20} color={theme.palette.info.main} />
          <Typography variant="h6" sx={{ color: theme.palette.info.main, fontWeight: 600 }}>
            {scheduledDevices}
          </Typography>
          <Typography variant="body2" sx={{ color: theme.palette.text.secondary }}>
            scheduled
          </Typography>
        </Stack>
      </Stack>

      {/* Right Section - Controls */}
      <Stack direction="row" spacing={2} alignItems="center">
        {/* All Devices Autocomplete */}
        <FormControl sx={{ minWidth: 150 }}>
          <Autocomplete
            fullWidth
            id="alertType"
            value={getDeviceTypes().find((option) => option.value === filters.deviceType) || null}
            options={getDeviceTypes()}
            loading={loadingDeviceTypes}
            sx={{
              width: '180Px',
              height: '47px',
              '& .MuiOutlinedInput-root': {
                p: 0.8,
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary',
                  borderWidth: 1.5
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.light',
                  borderWidth: 2
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                  borderWidth: 2
                },
                '&.Mui-focused': {
                  boxShadow: (theme) => `0 0 0 2px ${theme.palette.primary.main}22`
                }
              },
              '& .MuiAutocomplete-tag': {
                bgcolor: 'primary.lighter',
                border: '2px solid',
                borderColor: 'primary.main',
                '& .MuiSvgIcon-root': {
                  color: 'primary.main',
                  '&:hover': {
                    color: 'primary.dark'
                  }
                }
              }
            }}
            onChange={(event, newValue) => {
              updateFilters({ deviceType: newValue?.value as any });
            }}
            renderInput={(params) => <TextField {...params} placeholder="All devices" />}
          />
        </FormControl>

        {/* All ON Button */}
        <Button
          variant="outlined"
          startIcon={<Flash size={16} />}
          onClick={() => handleCommand(SMART_SOCKET_COMMANDS.TURN_ON)}
          disabled={filters.isSending}
          sx={{
            color: theme.palette.success.main,
            borderColor: theme.palette.success.main,
            borderRadius: 1,
            px: 2,
            py: 1,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              bgcolor: theme.palette.success.dark,
              color: theme.palette.text.primary
            }
          }}
        >
          All ON
        </Button>

        {/* All OFF Button */}
        <Button
          variant="outlined"
          startIcon={<Flash size={16} />}
          onClick={() => handleCommand(SMART_SOCKET_COMMANDS.TURN_OFF)}
          disabled={filters.isSending}
          sx={{
            color: theme.palette.error.main,
            borderColor: theme.palette.error.main,
            borderRadius: 1,
            px: 2,
            py: 1,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              bgcolor: theme.palette.error.dark,
              color: theme.palette.text.primary
            }
          }}
        >
          All OFF
        </Button>

        {/* Reset Button */}
        <Button
          variant="outlined"
          startIcon={<RefreshCircle size={16} />}
          onClick={() => handleCommand(SMART_SOCKET_COMMANDS.REBOOT)}
          disabled={filters.isSending}
          sx={{
            color: theme.palette.warning.main,
            borderColor: theme.palette.warning.main,
            borderRadius: 1,
            px: 2,
            py: 1,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              bgcolor: theme.palette.warning.dark,
              color: theme.palette.text.primary
            }
          }}
        >
          All Reboot
        </Button>
        {filters.isSending && <CircularProgress size={18} />}
        {/* Add Socket Button */}
        {/* <Button
          variant="outlined"
          startIcon={<AddCircle size={16} />}
          onClick={() => setAddSocketModal(true)}
          sx={{
            color: theme.palette.primary.main,
            borderColor: theme.palette.primary.main,
            borderRadius: 1,
            px: 2,
            py: 1,
            textTransform: 'none',
            fontWeight: 500,
            '&:hover': {
              bgcolor: theme.palette.primary.dark,
              color: theme.palette.text.primary
            }
          }}
        >
          Add New Socket
        </Button> */}
      </Stack>
      {/* <FormModal loading={false} modalToggler={setAddSocketModal} open={addSocketModal} closeOnBackDropClick={false}>
        <AddSocketForm action={FormActions.ADD} closeModal={(value) => setAddSocketModal(value)} />
      </FormModal> */}

      {/* Unified Command Modal */}
      {currentCommand && (
        <AlertAllDowlinkConfirmation
          buttonFunction={() => handleAllDownlinks(currentCommand)}
          handleClose={closeCommandModal}
          icon={commandConfigs[currentCommand as keyof typeof commandConfigs].icon}
          headerText={commandConfigs[currentCommand as keyof typeof commandConfigs].headerText}
          open={showCommandModal}
          primaryBtnText={commandConfigs[currentCommand as keyof typeof commandConfigs].primaryBtnText}
          avatarColor={commandConfigs[currentCommand as keyof typeof commandConfigs].avatarColor as ColorProps}
          buttonColor={
            commandConfigs[currentCommand as keyof typeof commandConfigs].buttonColor as
              | 'inherit'
              | 'primary'
              | 'secondary'
              | 'success'
              | 'error'
              | 'info'
              | 'warning'
          }
        />
      )}
    </Card>
  );
};
