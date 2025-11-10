import { ReactElement } from 'react';

// material-ui
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';

// PROJECT IMPORTS
import AuthCard from './AuthCard';

// ASSETS
import AuthBackground from '../../../public/assets/images/auth/AuthBackground';
import Logo from 'components/logo';
import { Typography } from '@mui/material';

interface Props {
  children: ReactElement;
}

// ==============================|| AUTHENTICATION - WRAPPER ||============================== //

const AuthWrapper = ({ children }: Props) => (
  <Box sx={{ minHeight: '100vh' }}>
    <AuthBackground />
    <Grid container direction="column" justifyContent="center" sx={{ minHeight: '100vh' }}>
      <Grid item xs={12}>
        <Grid
          alignItems="center"
          container
          item
          justifyContent="center"
          sx={{ minHeight: { xs: 'calc(100vh - 210px)', sm: 'calc(100vh - 134px)', md: 'calc(100vh - 112px)' } }}
          xs={12}
        >
          <Grid item>
            <Grid item sx={{ textAlign: 'center', my: 5 }} xs={12}>
              <Logo height={150} width={240} />
            </Grid>
            <AuthCard>{children}</AuthCard>
            <Box sx={{ textAlign: 'center', my: 2 }}>
              <Typography component="p" gutterBottom variant="body2">
                Demand Limiting Controller (DLC) Reg. U.S. Pat. Off.
              </Typography>
              <Typography component="p" gutterBottom variant="body2">
                © {new Date().getFullYear()} Customer Portal. All Rights Reserved.
              </Typography>
              <Typography component="p" variant="body2">
                Powered by Customer Portal.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  </Box>
);

export default AuthWrapper;
