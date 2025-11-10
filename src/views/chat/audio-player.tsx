import { FC } from 'react';
import { Box, IconButton, Typography, CircularProgress, styled } from '@mui/material';
import { Play, Pause, VolumeHigh, VolumeMute } from 'iconsax-react';
import { useAudioPlayer } from 'hooks/audio-player/useAudioPlayer';

const ProgressBar = styled(Box)(({ theme }) => ({
  flex: 1,
  height: 4,
  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
  borderRadius: theme.shape.borderRadius,
  cursor: 'pointer',
  position: 'relative',
  overflow: 'hidden',
  transition: 'height 0.2s ease',
  '&:hover': {
    height: 6
  }
}));

const Progress = styled(Box)(({ theme }) => ({
  height: '100%',
  backgroundColor: theme.palette.primary.main,
  borderRadius: theme.shape.borderRadius,
  transition: 'width 0.1s linear'
}));

interface AudioPlayerProps {
  url: string;
  duration: number;
  sx?: Record<string, unknown>;
  onPlay?: () => void;
  onPause?: () => void;
  onEnd?: () => void;
  onTimeUpdate?: (time: number) => void;
  className?: string;
  showVolumeControl?: boolean;
}

const AudioPlayer: FC<AudioPlayerProps> = ({ url, sx = {}, onPlay, onPause, onEnd, onTimeUpdate, showVolumeControl = true }) => {
  const { audioRef, playerState, togglePlay, toggleMute, handleProgressClick, formatTime } = useAudioPlayer(
    url,
    onPlay,
    onPause,
    onEnd,
    onTimeUpdate
  );

  const progressPercentage = playerState.duration > 0 ? (playerState.currentTime / playerState.duration) * 100 : 0;

  if (playerState.error) {
    return (
      <Typography color="error" variant="caption">
        {playerState.error}
      </Typography>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        minWidth: 300,
        position: 'relative',
        ...sx
      }}
    >
      <IconButton
        onClick={togglePlay}
        disabled={playerState.isLoading || !!playerState.error}
        sx={{
          '&:hover': { backgroundColor: 'action.hover' },
          '&.Mui-disabled': { opacity: 0.5 }
        }}
      >
        {playerState.isBuffering ? <CircularProgress size={20} /> : playerState.isPlaying ? <Pause size={20} /> : <Play size={20} />}
      </IconButton>

      <ProgressBar onClick={handleProgressClick}>
        <Progress
          sx={{
            width: `${Math.min(100, Math.max(0, progressPercentage))}%`
          }}
        />
      </ProgressBar>

      {showVolumeControl && (
        <IconButton onClick={toggleMute} size="small">
          {playerState.isMuted ? <VolumeMute size={20} /> : <VolumeHigh size={20} />}
        </IconButton>
      )}

      <Typography variant="caption" sx={{ minWidth: 70, textAlign: 'right' }}>
        {formatTime(playerState.currentTime)}/{formatTime(playerState.duration)}
      </Typography>

      <audio ref={audioRef} src={url} preload="metadata" />
    </Box>
  );
};

export default AudioPlayer;
