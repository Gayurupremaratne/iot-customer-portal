import React, { useState, useMemo } from 'react';
import { Box, Stack, Typography, Chip, useTheme, Popover, Tooltip, IconButton } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { ArrowDown2 } from 'iconsax-react';
import StorageIcon from '@mui/icons-material/Storage';
import RouterIcon from '@mui/icons-material/Router';
import DeviceHubIcon from '@mui/icons-material/DeviceHub';
import { DownlinkStatus, DownlinkStage } from '../types/common';

interface Command {
  commandDescription: string;
  status: string;
  hex: string;
  basename: string;
  updatedAt: string;
  retryCount: number;
  lastRetryAt: string | null;
  enqueuedAt: string;
  sentAt?: string;
  createdAt: string;
  errorAt?: string;
  ackAt?: string;
  error?: {
    code: string;
    description: string;
  };
}

interface RecentDownlinksProps {
  commands: Command[];
}

const getEffectiveStatus = (command: Command): string => {
  const { status, sentAt, ackAt } = command;

  if (status === DownlinkStatus.SUPERSEDED) {
    if (!sentAt && !ackAt) {
      return DownlinkStatus.PENDING;
    } else if (sentAt && !ackAt) {
      return DownlinkStatus.SENT;
    } else if (!sentAt && ackAt) {
      return DownlinkStatus.ACKNOWLEDGED;
    }
    // If both sentAt and ackAt exist, keep as superseded (stage 2)
    return status;
  }

  if (status === DownlinkStatus.APPLIED) {
    return DownlinkStatus.ACKNOWLEDGED;
  }

  return status;
};

const getStatusStage = (command: Command): number => {
  const effectiveStatus = getEffectiveStatus(command);

  if (effectiveStatus === DownlinkStatus.ACKNOWLEDGED || effectiveStatus === DownlinkStatus.APPLIED) {
    return DownlinkStage.ACKNOWLEDGED;
  } else if (effectiveStatus === DownlinkStatus.SENT) {
    return DownlinkStage.SENT;
  }
  return DownlinkStage.PENDING;
};

const isErrorStatus = (status: string): boolean => status.includes('error') || status.includes('nack') || status.includes('timeout');

const formatRelativeTime = (timestamp: string): string => {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  } catch {
    return 'Unknown time';
  }
};

const DownlinkCard: React.FC<{ command: Command; index: number }> = ({ command }) => {
  const theme = useTheme();
  const currentStage = getStatusStage(command);
  const hasError = isErrorStatus(command.status);

  return (
    <Box
      sx={{
        p: 2,
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        width: 400
      }}
    >
      <Stack spacing={1}>
        {/* Command Info */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2}>
          <Typography variant="body2" color="text.primary">
            {command?.commandDescription}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            {formatRelativeTime(command?.updatedAt)}
          </Typography>
        </Stack>

        {/* Progress Tracker */}
        <Stack direction="row" alignItems="center" justifyContent="space-around" sx={{ position: 'relative' }}>
          {/* Background line */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '10%',
              right: '10%',
              height: 3,
              backgroundColor: theme.palette.divider,
              transform: 'translateY(-50%)',
              zIndex: 0
            }}
          />
          {/* Progress line */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '10%',
              height: 3,
              transform: 'translateY(-50%)',
              zIndex: 1,
              width: currentStage >= DownlinkStage.ACKNOWLEDGED ? '80%' : currentStage >= DownlinkStage.SENT ? '40%' : '0%',
              backgroundColor: hasError
                ? theme.palette.error.main
                : currentStage >= DownlinkStage.SENT
                  ? theme.palette.success.main
                  : 'transparent',
              transition: 'all 0.3s ease'
            }}
          />

          <StageBox active={currentStage >= DownlinkStage.PENDING} hasError={hasError} icon={<StorageIcon />} label="Pending" />
          <StageBox active={currentStage >= DownlinkStage.SENT} hasError={hasError} icon={<RouterIcon />} label="Sent" />
          <StageBox active={currentStage >= DownlinkStage.ACKNOWLEDGED} hasError={hasError} icon={<DeviceHubIcon />} label="Acknowledged" />
        </Stack>
      </Stack>
    </Box>
  );
};

const StageBox: React.FC<{ active: boolean; hasError: boolean; icon: React.ReactNode; label: string }> = ({
  active,
  hasError,
  icon,
  label
}) => {
  const theme = useTheme();
  return (
    <Stack alignItems="center" spacing={1} sx={{ zIndex: 1 }}>
      <Tooltip title={label} arrow>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            backgroundColor: hasError ? theme.palette.error.main : active ? theme.palette.success.main : theme.palette.grey[400],
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `2px solid ${theme.palette.background.paper}`,
            cursor: 'pointer',
            '& svg': {
              fontSize: '18px'
            }
          }}
        >
          {icon}
        </Box>
      </Tooltip>
    </Stack>
  );
};

const RecentDownlinks: React.FC<RecentDownlinksProps> = ({ commands }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const sortedCommands = useMemo(
    () => [...commands].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
    [commands]
  );

  const mostRecent = sortedCommands[0];
  const rest = sortedCommands.slice(1);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const open = Boolean(anchorEl);

  return (
    <Box sx={{ width: 400 }}>
      {/* Show most recent */}
      {mostRecent && <DownlinkCard command={mostRecent} index={0} />}

      {/* Header with text, count, and icon button */}
      <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1} sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Recent Downlinks
        </Typography>
        <Chip label={commands.length} size="small" color="primary" variant="outlined" />
        <IconButton size="small" onClick={handleClick} disabled={commands.length === 0}>
          <ArrowDown2 />
        </IconButton>
      </Stack>

      {/* Show popover if more exist */}
      {rest.length > 0 && (
        <Popover
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <Box sx={{ p: 2, maxHeight: 300, overflowY: 'auto' }}>
            <Stack spacing={1}>
              {rest.map((cmd, i) => (
                <DownlinkCard key={i} command={cmd} index={i + 1} />
              ))}
            </Stack>
          </Box>
        </Popover>
      )}
    </Box>
  );
};

export default RecentDownlinks;
