// material-ui
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';

// project import
import Avatar from 'components/@extended/Avatar';
import { PopupTransition } from 'components/@extended/Transitions';

// assets
import { DirectboxSend } from 'iconsax-react';

interface Props {
  id: number;
  email: string;
  open: boolean;
  handleClose: () => void;
  buttonFunction: () => void;
}

export default function AlertResend({ email, open, handleClose, buttonFunction }: Props) {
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
          <Avatar color="warning" sx={{ width: 100, height: 100, fontSize: '1.75rem' }}>
            <DirectboxSend />
          </Avatar>
          <Stack spacing={2}>
            <Typography align="center" variant="h4">
              Resend Invite
            </Typography>
            <Typography align="center" color="secondary" variant="subtitle1">
              Are you sure you want to resend invite to {email}?
            </Typography>
          </Stack>

          <Stack direction="row" spacing={2} sx={{ width: 1 }}>
            <Button color="secondary" fullWidth onClick={handleClose} variant="outlined">
              Cancel
            </Button>
            <Button autoFocus color="error" fullWidth onClick={() => buttonFunction()} variant="contained">
              Resend
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
