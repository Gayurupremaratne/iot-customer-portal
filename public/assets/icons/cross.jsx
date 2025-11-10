import { useTheme } from '@mui/material';
import React from 'react';
import { ThemeMode } from 'types/config';

const CrossIcon = (props) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  return (
    <svg
      width={props.width || '24'}
      height={props.height || '24'}
      viewBox="0 0 24 24"
      fill={mode === ThemeMode.DARK ? '#FFFFFF' : '#00000'}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M19.207 6.207a1 1 0 0 0-1.414-1.414L12 10.586 6.207 4.793a1 1 0 0 0-1.414 1.414L10.586 12l-5.793 5.793a1 1 0 1 0 1.414 1.414L12 13.414l5.793 5.793a1 1 0 0 0 1.414-1.414L13.414 12l5.793-5.793z"
      />
    </svg>
  );
};

export default CrossIcon;
