'use client';

// NEXT
import Link from 'next/link';
import Image from 'next/image';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import { APP_DEFAULT_PATH } from 'config';

// ASSETS
const error500 = '/assets/images/maintenance/img-error-500.svg';

// ==============================|| ERROR 500 ||============================== //

function Error500Page() {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <>
      <Grid alignItems="center" container direction="column" justifyContent="center" spacing={3} sx={{ minHeight: '100vh' }}>
        <Grid item xs={12}>
          <Image
            alt="mantis"
            height={matchDownSM ? 325 : 370}
            src={error500}
            style={{
              maxWidth: '100%',
              height: 'auto'
            }}
            width={matchDownSM ? 350 : 396}
          />
        </Grid>
        <Grid item xs={12}>
          <Stack alignItems="center" justifyContent="center">
            <Typography align="center" variant={matchDownSM ? 'h2' : 'h1'}>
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
    </>
  );
}

export default Error500Page;
