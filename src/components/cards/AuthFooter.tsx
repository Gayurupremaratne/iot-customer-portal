// MATERIAL - UI
import { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';

// ==============================|| FOOTER - AUTHENTICATION ||============================== //

const AuthFooter = () => {
  const matchDownSM = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));

  return (
    <Container maxWidth="xl">
      <Stack
        direction={matchDownSM ? 'column' : 'row'}
        justifyContent={matchDownSM ? 'center' : 'space-between'}
        spacing={2}
        textAlign={matchDownSM ? 'center' : 'inherit'}
      >
        <Typography color="secondary" component="span" variant="subtitle2">
          Able Pro ♥ crafted by Team{' '}
          <Typography
            component={Link}
            href="https://themeforest.net/user/phoenixcoded/portfolio"
            target="_blank"
            underline="hover"
            variant="subtitle2"
          >
            Phoenixcoded
          </Typography>
        </Typography>

        <Stack direction={matchDownSM ? 'column' : 'row'} spacing={matchDownSM ? 1 : 3} textAlign={matchDownSM ? 'center' : 'inherit'}>
          <Typography
            color="secondary"
            component={Link}
            href="https://phoenixcoded.gitbook.io/able-pro/v/react"
            target="_blank"
            underline="hover"
            variant="subtitle2"
          >
            Documentation
          </Typography>
          <Typography
            color="secondary"
            component={Link}
            href="https://phoenixcoded.authordesk.app/"
            target="_blank"
            underline="hover"
            variant="subtitle2"
          >
            Support
          </Typography>
          <Typography
            color="secondary"
            component={Link}
            href="https://themeforest.net/user/phoenixcoded#contact"
            target="_blank"
            underline="hover"
            variant="subtitle2"
          >
            Contact
          </Typography>
        </Stack>
      </Stack>
    </Container>
  );
};

export default AuthFooter;
