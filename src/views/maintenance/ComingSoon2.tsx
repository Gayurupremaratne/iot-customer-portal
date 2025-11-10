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

// THIRD - PARTY
import { useTimer } from 'react-timer-hook';

// PROJECT IMPORTS
import { MainCard } from '@components/MainCard';
import IconButton from 'components/@extended/IconButton';

// ASSETS
import { Facebook, Google, Notification } from 'iconsax-react';
const coming = '/assets/images/maintenance/img-soon-2.svg';

// ==============================|| COMING SOON ||============================== //

const TimerBox = ({ count }: { count: number; label: string }) => {
  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <MainCard content={false} sx={{ width: { xs: 60, sm: 80 } }}>
      <Stack alignItems="center" justifyContent="center">
        <Box sx={{ py: 1.75 }}>
          <Typography variant={matchDownSM ? 'h4' : 'h2'}>{count}</Typography>
        </Box>
      </Stack>
    </MainCard>
  );
};

function ComingSoon2Page() {
  const time = new Date();
  time.setSeconds(time.getSeconds() + 3600 * 24 * 2 - 3600 * 15.5);

  const { seconds, minutes, hours, days } = useTimer({ expiryTimestamp: time });

  const theme = useTheme();
  const matchDownSM = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Container fixed>
      <Grid alignItems="center" container justifyContent="center" spacing={4} sx={{ minHeight: '100vh', py: 2 }}>
        <Grid item md={6}>
          <Box sx={{ height: { xs: 310, sm: 420 }, width: { xs: 360, sm: 'auto' } }}>
            <Image
              alt="mantis"
              height={matchDownSM ? 310 : 420}
              src={coming}
              style={{
                maxWidth: '100%',
                height: 'auto'
              }}
              width={matchDownSM ? 360 : 490}
            />
          </Box>
        </Grid>
        <Grid item md={6}>
          <Grid alignItems="center" container direction="column" spacing={3}>
            <Grid item xs={12}>
              <Stack alignItems="center" justifyContent="center" spacing={1}>
                <Typography align="center" variant="h1">
                  Coming Soon
                </Typography>
                <Typography align="center" color="textSecondary">
                  Something new is on its way
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack alignItems="center" direction="row" justifyContent="center" spacing={{ xs: 1, sm: 2 }}>
                <TimerBox count={days} label="day" />
                <TimerBox count={hours} label="hour" />
                <TimerBox count={minutes} label="min" />
                <TimerBox count={seconds} label="sec" />
              </Stack>
            </Grid>
            <Grid item sx={{ width: { xs: 380, md: 380, lg: 380 } }} xs={12}>
              <Stack spacing={3} sx={{ mt: 2 }}>
                <Stack direction="row" spacing={1}>
                  <TextField fullWidth placeholder="Email Address" />
                  <Button startIcon={<Notification variant="Bold" />} sx={{ width: '50%' }} variant="contained">
                    Notify Me
                  </Button>
                </Stack>
                <Stack alignItems="center" direction="row" justifyContent="center" spacing={2}>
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
        </Grid>
      </Grid>
    </Container>
  );
}

export default ComingSoon2Page;
