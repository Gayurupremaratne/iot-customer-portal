'use client';

// NEXT
import Image from 'next/image';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import IconButton from 'components/@extended/IconButton';

// ASSETS
import { Facebook, Google, Notification } from 'iconsax-react';
import AuthBackground from '../../../public/assets/images/auth/AuthBackground';
const coming1 = '/assets/images/maintenance/img-soon-1-1.png';
const coming2 = '/assets/images/maintenance/img-soon-1-2.png';

// ==============================|| COMING SOON ||============================== //

function ComingSoonPage() {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <>
      <AuthBackground />
      <Container fixed>
        <Grid alignItems="center" container justifyContent="center" spacing={4} sx={{ minHeight: '100vh' }}>
          <Grid item md={6}>
            <Box sx={{ width: { xs: 380, md: 570 }, margin: '0 auto' }}>
              <Grid container direction="column" spacing={3}>
                <Grid item xs={12}>
                  <Stack spacing={3}>
                    <Typography variant="h4">Coming Soon</Typography>
                    <Typography variant="h2">
                      <Box sx={{ color: theme.palette.primary.main, display: 'inline-block' }}>Able Pro</Box> - The Bootstrap Admin Template
                    </Typography>
                    <Typography color="textSecondary">
                      Presenting Material-UI based React Dashboard Template to build performance centric websites and applications.
                    </Typography>
                  </Stack>
                </Grid>
                <Grid item sx={{ width: { xs: 320, md: 380 } }} xs={12}>
                  <Stack spacing={3} sx={{ mt: 2 }}>
                    <Stack direction="row" spacing={1}>
                      <TextField fullWidth placeholder="Email Address" />
                      <Button startIcon={<Notification variant="Bold" />} sx={{ width: { xs: '100%', md: '50%' } }} variant="contained">
                        Notify Me
                      </Button>
                    </Stack>
                    <Stack alignItems="center" direction="row" spacing={2}>
                      <IconButton color="secondary" shape="rounded">
                        <Facebook size={20} variant="Bulk" />
                      </IconButton>
                      <IconButton color="secondary" shape="rounded">
                        <Google size={20} variant="Bulk" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
          </Grid>
          <Grid item md={6}>
            <Stack alignItems="center" direction="row" spacing={2} sx={{ width: { xs: 360, sm: 'auto' } }}>
              <Image
                alt="coming soon 1"
                height={matchDownSM ? 310 : 420}
                src={coming1}
                style={{
                  maxWidth: '100%',
                  height: 'auto'
                }}
                width={matchDownSM ? 360 : 490}
              />
              <Image
                alt="coming soon 1"
                height={matchDownSM ? 310 : 420}
                src={coming2}
                style={{
                  maxWidth: '100%',
                  height: 'auto'
                }}
                width={matchDownSM ? 360 : 490}
              />
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

export default ComingSoonPage;
