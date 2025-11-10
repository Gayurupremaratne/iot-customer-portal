'use client';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// ASSETS
import { Code1, Link1 } from 'iconsax-react';
import { ThemeMode } from 'types/config';

// ==============================|| COMPONENTS - BREADCRUMBS  ||============================== //

interface Props {
  title: string;
  caption?: string;
  directory?: string;
  link?: string;
}

const ComponentHeader = ({ title, caption, directory, link }: Props) => {
  const theme = useTheme();

  return (
    <Box sx={{ pl: { xs: 1.5, sm: 3, xl: 8 } }}>
      <Stack spacing={1.25}>
        <Typography sx={{ fontWeight: 700 }} variant="h2">
          {title}
        </Typography>
        {caption && (
          <Typography color="text.secondary" variant="h6">
            {caption}
          </Typography>
        )}
        {directory && (
          <Typography color="text.secondary" variant="caption">
            <Stack alignItems="center" columnGap={1} direction="row">
              <Code1 size={14} />
              {directory}
            </Stack>
          </Typography>
        )}
        {link && (
          <Box>
            <Button
              color="secondary"
              component={Link}
              href={link}
              startIcon={<Link1 size={16} />}
              sx={{
                fontWeight: 500,
                bgcolor: 'secondary.light',
                color: 'secondary.darker',
                '&:hover': {
                  color: 'secondary.lighter',
                  ...(theme.palette.mode === ThemeMode.DARK && {
                    bgcolor: 'secondary.200',
                    color: 'secondary.darker'
                  })
                }
              }}
              target="_blank"
              variant="contained"
            >
              Reference
            </Button>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default ComponentHeader;
