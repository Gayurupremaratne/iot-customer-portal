import { SyntheticEvent } from 'react';

// MATERIAL - UI
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Fade from '@mui/material/Fade';
import Grow from '@mui/material/Grow';
import Slide, { SlideProps } from '@mui/material/Slide';
import Stack from '@mui/material/Stack';
import MuiSnackbar from '@mui/material/Snackbar';

// PROJECT IMPORTS
import IconButton from './IconButton';
import { closeSnackbar, useGetSnackbar } from 'api/snackbar';

// ASSETS
import { Add } from 'iconsax-react';

// TYPES
import { KeyedObject } from 'types/root';

// ANIMATION FUNCTION
function TransitionSlideLeft(props: SlideProps) {
  return <Slide {...props} direction="left" />;
}

function TransitionSlideUp(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

function TransitionSlideRight(props: SlideProps) {
  return <Slide {...props} direction="right" />;
}

function TransitionSlideDown(props: SlideProps) {
  return <Slide {...props} direction="down" />;
}

function GrowTransition(props: SlideProps) {
  return <Grow {...props} />;
}

// ANIMATION OPTIONS
const animation: KeyedObject = {
  SlideLeft: TransitionSlideLeft,
  SlideUp: TransitionSlideUp,
  SlideRight: TransitionSlideRight,
  SlideDown: TransitionSlideDown,
  Grow: GrowTransition,
  Fade
};

// ==============================|| SNACKBAR ||============================== //

const Snackbar = () => {
  const { snackbar } = useGetSnackbar();

  const handleClose = (event: SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    closeSnackbar();
  };

  return (
    <>
      {/* default snackbar */}
      {snackbar.variant === 'default' && (
        <MuiSnackbar
          action={
            <>
              <Button color="secondary" onClick={handleClose} size="small">
                UNDO
              </Button>
              <IconButton aria-label="close" color="inherit" onClick={handleClose} size="small">
                <Add style={{ transform: 'rotate(45deg)' }} />
              </IconButton>
            </>
          }
          anchorOrigin={snackbar.anchorOrigin}
          autoHideDuration={1500}
          message={snackbar.message}
          onClose={handleClose}
          open={snackbar.open}
          TransitionComponent={animation[snackbar.transition]}
        />
      )}

      {/* alert snackbar */}
      {snackbar.variant === 'alert' && (
        <MuiSnackbar
          anchorOrigin={snackbar.anchorOrigin}
          autoHideDuration={1500}
          onClose={handleClose}
          open={snackbar.open}
          TransitionComponent={animation[snackbar.transition]}
        >
          <Alert
            action={
              <Stack alignItems="center" direction="row">
                {snackbar.actionButton !== false && (
                  <Button color={snackbar.alert.color} onClick={handleClose} size="small">
                    UNDO
                  </Button>
                )}
                {snackbar.close !== false && (
                  <IconButton aria-label="close" color={snackbar.alert.color} onClick={handleClose} size="small" variant="contained">
                    <Add style={{ transform: 'rotate(45deg)' }} />
                  </IconButton>
                )}
              </Stack>
            }
            color={snackbar.alert.color}
            sx={{
              ...snackbar.alert.sx,
              ...(snackbar.alert.variant === 'outlined' && {
                bgcolor: 'background.default'
              })
            }}
            variant={snackbar.alert.variant}
          >
            {snackbar.message}
          </Alert>
        </MuiSnackbar>
      )}
    </>
  );
};

export default Snackbar;
