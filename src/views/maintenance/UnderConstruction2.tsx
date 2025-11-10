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
const construction = '/assets/images/maintenance/img-construction-2.svg';

// ==============================|| UNDER CONSTRUCTION ||============================== //

function UnderConstructionPage() {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Grid alignItems="center" container direction="column" justifyContent="center" spacing={3} sx={{ minHeight: '100vh', py: 2 }}>
      <Grid item xs={12}>
        <Image
          alt="under construction"
          height={matchDownSM ? 325 : 370}
          src={construction}
          style={{
            maxWidth: '100%',
            height: 'auto'
          }}
          width={matchDownSM ? 350 : 396}
        />
      </Grid>
      <Grid item xs={12}>
        <Stack alignItems="center" justifyContent="center" spacing={2}>
          <Typography align="center" variant="h1">
            Under Construction
          </Typography>
          <Typography align="center" color="textSecondary" sx={{ width: '85%' }}>
            Hey! Please check out this site later. We are doing some maintenance on it right now.
          </Typography>
          <Button component={Link} href={APP_DEFAULT_PATH} variant="contained">
            Back To Home
          </Button>
        </Stack>
      </Grid>
    </Grid>
  );
}

export default UnderConstructionPage;
