'use client';

// NEXT
import Link from 'next/link';
import Image from 'next/image';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import { APP_DEFAULT_PATH } from '../config';

// ASSETS
const error500 = '/assets/images/maintenance/img-error-500.svg';

// ==============================|| ERROR 500 ||============================== //

function Error500() {
  const theme = useTheme();
  const downSM = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Grid alignItems="center" container direction="column" justifyContent="center" spacing={3} sx={{ minHeight: '100vh' }}>
      <Grid item xs={12}>
        <Box sx={{ width: downSM ? 240 : 325 }}>
          <Image
            alt="mantis"
            height={downSM ? 325 : 370}
            src={error500}
            style={{
              maxWidth: '100%',
              height: 'auto'
            }}
            width={downSM ? 350 : 396}
          />
        </Box>
      </Grid>
      <Grid item xs={12}>
        <Stack alignItems="center" justifyContent="center">
          <Typography align="center" variant={downSM ? 'h2' : 'h1'}>
            Internal Server Error
          </Typography>
          <Typography align="center" color="textSecondary" sx={{ width: { xs: '73%', sm: '70%' }, mt: 1 }} variant="body2">
            Server error 500. we fixing the problem. please try again at a later stage.
          </Typography>
          <Button component={Link} href={APP_DEFAULT_PATH} sx={{ textTransform: 'none', mt: 4 }} variant="contained">
            Back To Home
          </Button>
        </Stack>
      </Grid>
    </Grid>
  );
}

export default Error500;
