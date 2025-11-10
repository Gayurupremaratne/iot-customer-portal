// EllipsisText.tsx
import React, { useRef, useState, useEffect } from 'react';
import { Typography, Tooltip } from '@mui/material';

interface EllipsisTextProps {
  text: string;
  maxWidth?: string | number;
  variant?: 'body1' | 'body2' | 'subtitle1' | 'subtitle2' | 'h6' | 'h5' | 'h4' | 'h3' | 'h2' | 'h1';
  onClick?: () => void;
}

const EllipsisText: React.FC<EllipsisTextProps> = ({ text, maxWidth = '120px', variant = 'subtitle1', onClick }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isOverflowed, setIsOverflowed] = useState(false);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      setIsOverflowed(el.scrollWidth > el.clientWidth);
    }
  }, [text]);

  return (
    <Tooltip title={text} disableHoverListener={!isOverflowed} arrow>
      <Typography
        variant={variant}
        ref={textRef}
        onClick={onClick}
        sx={{
          maxWidth,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          cursor: 'pointer'
        }}
      >
        {text}
      </Typography>
    </Tooltip>
  );
};

export default EllipsisText;
