import { ReactNode } from 'react';

export interface FileInputProps {
  onChange: (file: File | null) => void;
  accept?: string;
  disabled?: boolean;
  label?: string;
  icon?: ReactNode;
  maxSize?: number;
  error?: string;
  helperText?: string;
  buttonText?: string;
  sx?: Record<string, unknown>;
}

import { FC, ChangeEvent, useRef, useState } from 'react';
import { IconButton, InputLabel, Box, styled, Tooltip, FormHelperText } from '@mui/material';
import { Paperclip } from 'iconsax-react';

const HiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1
});

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) {
    return '0 Bytes';
  }
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

const FileInput: FC<FileInputProps> = ({
  onChange,
  accept = '*/*',
  disabled = false,
  label = '',
  icon = <Paperclip />,
  maxSize,
  error,
  helperText,
  buttonText,
  sx = {}
}) => {
  const [hovered, setHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = `file-input-${Math.random().toString(36).substr(2, 9)}`;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;

    if (file && maxSize && file.size > maxSize) {
      onChange(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      return;
    }

    onChange(file);
  };

  const tooltipTitle = [
    buttonText || 'Choose file',
    accept !== '*/*' && `Accepted formats: ${accept}`,
    maxSize && `Max size: ${formatFileSize(maxSize)}`
  ]
    .filter(Boolean)
    .join(' • ');

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'inline-flex',
        flexDirection: 'column',
        ...sx
      }}
    >
      {label && (
        <InputLabel
          htmlFor={inputId}
          sx={{
            position: 'absolute',
            top: -20,
            fontSize: '0.75rem',
            color: error ? 'error.main' : 'text.secondary'
          }}
        >
          {label}
        </InputLabel>
      )}

      <HiddenInput
        ref={inputRef}
        type="file"
        onChange={handleChange}
        accept={accept}
        id={inputId}
        disabled={disabled}
        aria-label={label || 'Choose file'}
      />

      <Tooltip title={tooltipTitle} arrow>
        <IconButton
          component="label"
          htmlFor={inputId}
          disabled={disabled}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          sx={{
            color: error ? 'error.main' : hovered ? 'primary.main' : 'text.secondary',
            '&:hover': {
              backgroundColor: 'action.hover'
            }
          }}
        >
          {icon}
        </IconButton>
      </Tooltip>

      {(error || helperText) && (
        <FormHelperText
          error={!!error}
          sx={{
            mt: 0.5,
            position: 'absolute',
            top: '100%'
          }}
        >
          {error || helperText}
        </FormHelperText>
      )}
    </Box>
  );
};

export default FileInput;
