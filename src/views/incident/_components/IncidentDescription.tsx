import React from 'react';
import { Box } from '@mui/material';
import DOMPurify from 'dompurify';

interface IncidentDescriptionProps {
  description: string;
}

export const IncidentDescription: React.FC<IncidentDescriptionProps> = ({ description }) => {
  const sanitizeHTML = (html: string): string => {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'ul', 'ol', 'li', 'strong', 'em', 'u', 'strike', 'a', 'blockquote'],
      ALLOWED_ATTR: ['href', 'target', 'rel']
    });
  };

  return (
    <Box
      sx={{
        '& h2': {
          fontSize: { xs: '1.25rem', sm: '1.5rem' },
          fontWeight: 600,
          mb: 2,
          color: 'text.primary'
        },
        '& p': {
          mb: 2,
          color: 'text.primary'
        },
        '& ul, & ol': {
          pl: 3,
          mb: 2
        },
        '& li': {
          mb: 1
        },
        '& strong': {
          fontWeight: 600,
          color: 'text.primary'
        },
        '& em': {
          fontStyle: 'italic'
        }
      }}
    >
      <div dangerouslySetInnerHTML={{ __html: sanitizeHTML(description) }} />
    </Box>
  );
};
