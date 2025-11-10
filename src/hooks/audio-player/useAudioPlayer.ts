import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

interface AudioPlayerState {
  isPlaying: boolean;
  currentTime: number;
  isLoading: boolean;
  error: string | null;
  volume: number;
  isMuted: boolean;
  isBuffering: boolean;
  duration: number;
}

const initialPlayerState: AudioPlayerState = {
  isPlaying: false,
  currentTime: 0,
  isLoading: true,
  error: null,
  volume: 1,
  isMuted: false,
  isBuffering: false,
  duration: 0
};

export const useAudioPlayer = (
  url: string,
  onPlay?: () => void,
  onPause?: () => void,
  onEnd?: () => void,
  onTimeUpdate?: (time: number) => void
) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playerState, setPlayerState] = useState<AudioPlayerState>(initialPlayerState);

  const updatePlayerState = useCallback((updates: Partial<AudioPlayerState>) => {
    setPlayerState((prev) => ({ ...prev, ...updates }));
  }, []);

  const handlePlay = useCallback(() => {
    if (audioRef.current) {
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            updatePlayerState({ isPlaying: true, isBuffering: false });
            onPlay?.();
          })
          .catch((error) => {
            console.error('Audio playback failed:', error);
            updatePlayerState({
              error: 'Failed to play audio',
              isPlaying: false,
              isBuffering: false
            });
          });
      }
    }
  }, [onPlay, updatePlayerState]);

  const handlePause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      updatePlayerState({ isPlaying: false });
      onPause?.();
    }
  }, [onPause, updatePlayerState]);

  const togglePlay = useCallback(() => {
    if (playerState.isLoading) {
      return;
    }
    if (playerState.isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  }, [playerState.isPlaying, playerState.isLoading, handlePlay, handlePause]);

  const toggleMute = useCallback(() => {
    if (!audioRef.current) {
      return;
    }

    const newMutedState = !playerState.isMuted;
    audioRef.current.muted = newMutedState;
    updatePlayerState({
      isMuted: newMutedState,
      volume: newMutedState ? 0 : playerState.volume || 1
    });
  }, [playerState.isMuted, playerState.volume, updatePlayerState]);

  const updateDuration = useCallback(() => {
    if (audioRef.current) {
      const duration = audioRef.current.duration;
      if (duration && !isNaN(duration) && duration !== Infinity) {
        updatePlayerState({ duration });
      }
    }
  }, [updatePlayerState]);

  // Set up initial audio state and metadata loading
  useEffect(() => {
    if (!url) {
      updatePlayerState({
        error: 'Audio source not provided',
        isLoading: false,
        duration: 0
      });
      return;
    }

    // Reset state when URL changes
    updatePlayerState({
      isPlaying: false,
      currentTime: 0,
      error: null,
      isLoading: true,
      duration: 0 // Reset duration when URL changes
    });

    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const handleLoadedMetadata = () => {
      updateDuration();
      updatePlayerState({ isLoading: false });
    };

    const handleLoadedData = () => {
      updateDuration();
      updatePlayerState({ isLoading: false });
    };

    const handleDurationChange = () => {
      updateDuration();
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('loadeddata', handleLoadedData);
    audio.addEventListener('durationchange', handleDurationChange);

    // Force load if it's a blob URL
    if (url.startsWith('blob:')) {
      audio.load();
    }

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('loadeddata', handleLoadedData);
      audio.removeEventListener('durationchange', handleDurationChange);
    };
  }, [url, updatePlayerState, updateDuration]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      const currentTime = audioRef.current.currentTime;
      const duration = audioRef.current.duration;

      if (!isNaN(currentTime) && !isNaN(duration) && duration > 0) {
        updatePlayerState({
          currentTime,
          duration
        });
        onTimeUpdate?.(currentTime);
      }
    }
  }, [onTimeUpdate, updatePlayerState]);

  const handleProgressClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!audioRef.current || !playerState.duration) {
        return;
      }

      const bounds = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const percentage = x / bounds.width;
      const newTime = percentage * playerState.duration;

      if (!isNaN(newTime) && isFinite(newTime)) {
        audioRef.current.currentTime = newTime;
        updatePlayerState({ currentTime: newTime });
      }
    },
    [playerState.duration, updatePlayerState]
  );

  const formatTime = useCallback((time: number): string => {
    if (isNaN(time) || !isFinite(time)) {
      return '0:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, []);

  // Set up audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const handlers = {
      loadstart: () => updatePlayerState({ isLoading: true, error: null }),
      canplay: () => updatePlayerState({ isLoading: false }),
      ended: () => {
        updatePlayerState({ isPlaying: false, currentTime: 0 });
        onEnd?.();
      },
      error: (e: Event) => {
        const error = (e.target as HTMLAudioElement).error;
        updatePlayerState({
          isLoading: false,
          error: error?.message || 'Failed to load audio',
          isPlaying: false
        });
      },
      waiting: () => updatePlayerState({ isBuffering: true }),
      playing: () => updatePlayerState({ isBuffering: false }),
      timeupdate: handleTimeUpdate,
      progress: updateDuration // Add progress event to update duration
    };

    Object.entries(handlers).forEach(([event, handler]) => {
      audio.addEventListener(event, handler);
    });

    return () => {
      Object.entries(handlers).forEach(([event, handler]) => {
        audio.removeEventListener(event, handler);
      });
    };
  }, [handleTimeUpdate, onEnd, updatePlayerState, updateDuration]);

  const validatedUrl = useMemo(() => {
    try {
      if (!url) {
        return '';
      }

      // Handle blob URLs
      if (url.startsWith('blob:')) {
        return url;
      }

      // Handle relative URLs
      if (url.startsWith('/')) {
        return `${window.location.origin}${url}`;
      }

      // Handle absolute URLs
      new URL(url); // This will throw if URL is invalid
      return url;
    } catch (error) {
      console.error('Invalid audio URL:', error);
      return '';
    }
  }, [url]);

  useEffect(() => {
    if (!validatedUrl) {
      setPlayerState((prev) => ({
        ...prev,
        error: 'Invalid audio source',
        isLoading: false
      }));
      return;
    }

    if (audioRef.current) {
      audioRef.current.src = validatedUrl;
      audioRef.current.load();

      const handleLoadError = () => {
        setPlayerState((prev) => ({
          ...prev,
          error: 'Failed to load audio file',
          isLoading: false
        }));
      };

      audioRef.current.addEventListener('error', handleLoadError);

      return () => {
        if (audioRef.current) {
          audioRef.current.removeEventListener('error', handleLoadError);
        }
      };
    }
  }, [validatedUrl]);

  return {
    audioRef,
    playerState,
    togglePlay,
    toggleMute,
    handleProgressClick,
    formatTime,
    isReady: !!validatedUrl && !playerState.error
  };
};
