'use client';

import { Card, Typography, Switch, IconButton, Divider, Tooltip, Button, useTheme, CircularProgress } from '@mui/material';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
// import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import TimelapseRoundedIcon from '@mui/icons-material/TimelapseRounded';
import TvIcon from '@mui/icons-material/Tv';
import RouterIcon from '@mui/icons-material/Router';
import PowerIcon from '@mui/icons-material/Power';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ComputerIcon from '@mui/icons-material/Computer';
import SpeakerIcon from '@mui/icons-material/Speaker';
import KitchenIcon from '@mui/icons-material/Kitchen';
import React, { useState, useEffect, useRef } from 'react';
import moment from 'moment-timezone';
import { enqueueSnackbar } from 'notistack';
import AlertDeleteModal from '@components/AlertDeleteModal';
import FormModal from '@components/FormModal';
import { FormActions } from 'types/common';
import DelayForm from 'sections/smart-socket/form/delay-form';
import { SmartSocketCardProps, SmartSocketDownlinkParams } from 'types/smart-socket';
import { useDeleteSmartSocket, useSendSingleDownlink } from 'hooks/smart-socket/smart-socket';
import { SMART_SOCKET_COMMANDS } from '../constants/downlink-commands';
import { useSocketStore } from 'store/socket';
import { useTableFilters } from 'hooks/useTableFilters';
import { Trash } from 'iconsax-react';

const SingleSocketCard = (smartSocket: SmartSocketCardProps & { applicationId: string }) => {
  const theme = useTheme();
  const sendSingleDownlink = useSendSingleDownlink();
  const deleteSmartSocket = useDeleteSmartSocket();
  const [delayModal, setDelayModal] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [deleteModal, setDeleteModal] = useState<boolean>(false);
  const [isSocketOn, setIsSocketOn] = useState<boolean>(smartSocket.isOn || false);
  const [isToggling, setIsToggling] = useState<boolean>(false);
  const [energyToday, setEnergyToday] = useState<string | undefined>(smartSocket.energyToday);
  const [lastUpdated, setLastUpdated] = useState<Date | undefined>(smartSocket.lastUpdated);
  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousToggleStateRef = useRef<boolean | null>(null);
  const { filters, updateFilters } = useTableFilters('smart-socket');
  const socket = useSocketStore((state) => state.socket);

  // WebSocket subscription configuration
  const WS_SUBSCRIPTION_CONFIG = {
    domain: 'single-smart-socket',
    target: 'socket-' + smartSocket.deviceEui.toLowerCase()
  } as const;

  // Get icon based on socket type
  const getSocketIcon = (type?: string) => {
    switch (type?.toLowerCase()) {
      case 'tv':
      case 'television':
      case 'monitor':
        return <TvIcon fontSize="small" />;
      case 'modem':
      case 'router':
      case 'wifi':
        return <RouterIcon fontSize="small" />;
      case 'computer':
      case 'pc':
      case 'laptop':
        return <ComputerIcon fontSize="small" />;
      case 'light':
      case 'bulb':
      case 'lamp':
        return <LightbulbIcon fontSize="small" />;
      case 'speaker':
      case 'audio':
        return <SpeakerIcon fontSize="small" />;
      case 'kitchen':
      case 'appliance':
        return <KitchenIcon fontSize="small" />;
      case 'power':
      case 'outlet':
      default:
        return <PowerIcon fontSize="small" />;
    }
  };

  useEffect(() => {
    if (!socket || !smartSocket) {
      return;
    }

    socket.emit('subscribeToWSData', WS_SUBSCRIPTION_CONFIG);

    const handleDeviceUpdate = (data: any) => {
      // Validate device match
      const incomingDevEUI = data?.deviceEUI || data?.devEUI || data?.deviceEui;
      if (!incomingDevEUI || incomingDevEUI.toLowerCase() !== smartSocket.deviceEui.toLowerCase()) {
        return;
      }

      // Stop pending toggle/loading state when a response arrives
      if (toggleTimerRef.current) {
        clearTimeout(toggleTimerRef.current);
        toggleTimerRef.current = null;
      }
      setIsToggling(false);
      updateFilters({ isSending: false });

      if (!data?.success) {
        enqueueSnackbar(data?.message || 'Failed to send smart socket downlink', { variant: 'error' });
        return;
      }

      // Update local state from incoming payload
      if (typeof data?.socketStatus === 'string') {
        setIsSocketOn(data.socketStatus.toUpperCase() === 'ON');
      }
      if (typeof data?.energyToday !== 'undefined') {
        setEnergyToday(data.energyToday);
      }
      if (typeof data?.timestamp === 'string') {
        setLastUpdated(data.timestamp);
      }
    };

    socket.on('message', handleDeviceUpdate);

    return () => {
      socket.emit('unsubscribeFromWSData', WS_SUBSCRIPTION_CONFIG);
      socket.off('message', handleDeviceUpdate);
    };
  }, [socket, smartSocket]);

  // Sync local state with prop changes
  useEffect(() => {
    setIsSocketOn(smartSocket.isOn || false);
    setEnergyToday(smartSocket.energyToday);
    setLastUpdated(smartSocket.lastUpdated);
  }, [smartSocket.isOn, smartSocket.energyToday, smartSocket.lastUpdated]);

  const handleToggle = (next: boolean) => {
    // remember state before attempting toggle
    previousToggleStateRef.current = isSocketOn;
    setIsSocketOn(next);
    const payload: SmartSocketDownlinkParams = {
      devEUI: smartSocket.deviceEui ?? '',
      applicationId: smartSocket.applicationId,
      command: next == true ? SMART_SOCKET_COMMANDS.TURN_ON : SMART_SOCKET_COMMANDS.TURN_OFF
    };
    sendSingleDownlink.mutate({ payload });
    setIsToggling(true);
    if (toggleTimerRef.current) {
      clearTimeout(toggleTimerRef.current);
    }
    toggleTimerRef.current = setTimeout(() => {
      setIsToggling(false);
      if (previousToggleStateRef.current !== null) {
        setIsSocketOn(previousToggleStateRef.current);
      }
      updateFilters({ isSending: false });
      enqueueSnackbar(`No response from ${smartSocket.deviceName}. Reverted to previous state.`, { variant: 'warning' });
    }, 60_000);
  };

  useEffect(() => {
    return () => {
      if (toggleTimerRef.current) {
        clearTimeout(toggleTimerRef.current);
      }
    };
  }, []);

  const handleClose = () => {
    setOpen(!open);
  };

  const handleRefresh = () => {
    const payload: SmartSocketDownlinkParams = {
      devEUI: smartSocket.deviceEui ?? '',
      applicationId: smartSocket.applicationId,
      command: SMART_SOCKET_COMMANDS.GET_STATUS
    };
    sendSingleDownlink.mutate({ payload });
    setIsToggling(true);
    toggleTimerRef.current = setTimeout(() => {
      setIsToggling(false);
    }, 60_000);
  };
  // const handleSchedule = () => {
  //   setScheduleModal(true);
  // };

  const handleReset = () => {
    const payload: SmartSocketDownlinkParams = {
      devEUI: smartSocket.deviceEui ?? '',
      applicationId: smartSocket.applicationId,
      command: SMART_SOCKET_COMMANDS.REBOOT
    };
    sendSingleDownlink.mutate({ payload });
    setIsToggling(true);
    handleClose();
    toggleTimerRef.current = setTimeout(() => {
      setIsToggling(false);
    }, 60_000);
  };

  const handleDelay = () => {
    setDelayModal(true);
  };

  const handleDelete = () => {
    setDeleteModal(true);
  };

  return (
    <Card
      style={{
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        width: '100%',
        backgroundColor: isSocketOn ? `${theme.palette.success.main}08` : theme.palette.background.paper,
        border: isSocketOn ? `2px solid ${theme.palette.success.main}` : `1px solid ${theme.palette.divider}`,
        boxShadow: isSocketOn ? `0 0 0 1px ${theme.palette.success.main}20` : 'none'
      }}
    >
      {/** Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {getSocketIcon(smartSocket.type)}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="h5">{smartSocket.deviceName}</Typography>
            <Typography variant="caption" color="textSecondary">
              {smartSocket.deviceEui.toLowerCase()}
            </Typography>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Switch
            checked={isSocketOn}
            onChange={(e) => handleToggle(e.target.checked)}
            color="success"
            disabled={isToggling || filters.isSending}
          />
          {isToggling && <CircularProgress size={18} />}
        </div>
      </div>

      {/** Schedule row */}
      {/* <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle1" color="textSecondary">
          Next: {smartSocket.nextActionLabel}
        </Typography>
        <Typography variant="subtitle1">{smartSocket.nextActionTime}</Typography>
      </div> */}

      {/** Energy Today */}
      <div>
        <Typography variant="subtitle1" color="textSecondary">
          Energy Today
        </Typography>
        <Typography variant="h5">{energyToday != null ? (Number(energyToday) / 1000).toFixed(2) : '-'} kWh</Typography>
      </div>

      {/** Last updated */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" color="textSecondary">
            Last Updated
          </Typography>
          <Typography variant="body2">{lastUpdated ? moment(lastUpdated).tz(smartSocket?.timezone).fromNow() : '-'}</Typography>
        </div>
        <Tooltip title="Refresh">
          <IconButton onClick={handleRefresh} size="small" disabled={isToggling || filters.isSending}>
            <RefreshRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>

      <Divider />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        {/* <Tooltip title="Schedule">
          <Button
            onClick={handleSchedule}
            startIcon={<ScheduleRoundedIcon fontSize="small" />}
            variant="text"
            size="small"
            disableElevation
            disableRipple
            sx={{
              px: 1,
              py: 0.5,
              borderRadius: 2,
              textTransform: 'none',
              color: 'text.primary',
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            Schedule
          </Button>
        </Tooltip> */}
        <Tooltip title="Reset">
          <Button
            onClick={() => setOpen(true)}
            startIcon={<RestartAltRoundedIcon fontSize="small" />}
            variant="text"
            size="small"
            disableElevation
            disableRipple
            disabled={isToggling || filters.isSending}
            sx={{
              px: 1,
              py: 0.5,
              borderRadius: 2,
              textTransform: 'none',
              color: 'text.primary',
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            Reboot
          </Button>
        </Tooltip>
        <Tooltip title="Delay">
          <Button
            onClick={handleDelay}
            startIcon={<TimelapseRoundedIcon fontSize="small" />}
            variant="text"
            size="small"
            disabled={isToggling || filters.isSending}
            disableElevation
            disableRipple
            sx={{
              px: 1,
              py: 0.5,
              borderRadius: 2,
              textTransform: 'none',
              color: 'text.primary',
              '&:hover': { backgroundColor: 'action.hover' }
            }}
          >
            Delay
          </Button>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton
            onClick={handleDelete}
            size="small"
            disabled={isToggling || filters.isSending}
            sx={{
              color: 'error.main',
              '&:hover': { backgroundColor: 'error.light', color: 'error.dark' }
            }}
          >
            <Trash />
          </IconButton>
        </Tooltip>
      </div>
      <AlertDeleteModal
        buttonFunction={handleReset}
        handleClose={handleClose}
        icon={<RestartAltRoundedIcon />}
        headerText={'Are you sure you want to reboot?'}
        open={open}
        primaryBtnText={'Reset'}
      />
      <FormModal loading={false} modalToggler={setDelayModal} open={delayModal} closeOnBackDropClick={true} width={600}>
        <DelayForm
          action={FormActions.ADD}
          closeModal={(value) => setDelayModal(value)}
          socket={smartSocket}
          applicationId={smartSocket.applicationId}
        />
      </FormModal>
      <AlertDeleteModal
        buttonFunction={() => {
          deleteSmartSocket.mutate(smartSocket.deviceEui);
          setDeleteModal(false);
        }}
        handleClose={() => setDeleteModal(false)}
        icon={<Trash />}
        headerText={'Are you sure you want to delete this smart socket?'}
        open={deleteModal}
        primaryBtnText={'Delete'}
      />
    </Card>
  );
};

export default SingleSocketCard;
