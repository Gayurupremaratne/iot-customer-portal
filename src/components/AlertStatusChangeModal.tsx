// material-ui
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';

// project import
import { PopupTransition } from 'components/@extended/Transitions';

interface Props {
  headerText: string;
  open: boolean;
  subText?: string;
  primaryBtnText: string;
  handleClose: () => void;
  buttonFunction: () => void;
}

export default function AlertStatusChange({ headerText, open, subText, primaryBtnText, handleClose, buttonFunction }: Props) {
  return (
    <Dialog
      aria-describedby="column-delete-description"
      aria-labelledby="column-delete-title"
      keepMounted
      maxWidth="xs"
      onClose={handleClose}
      open={open}
      TransitionComponent={PopupTransition}
    >
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack alignItems="center" spacing={3.5}>
          <Stack spacing={2}>
            <Typography align="center" variant="h4">
              {headerText}
            </Typography>
            <Typography align="center" color="secondary" variant="subtitle1">
              {subText}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button color="secondary" fullWidth onClick={handleClose} variant="outlined">
              Cancel
            </Button>
            <Button
              autoFocus
              color="primary"
              fullWidth
              onClick={() => {
                buttonFunction();
                handleClose();
              }}
              variant="contained"
            >
              {primaryBtnText}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
