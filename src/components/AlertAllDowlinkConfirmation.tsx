// material-ui
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import DialogContent from '@mui/material/DialogContent';

// project import
import Avatar from 'components/@extended/Avatar';
import { PopupTransition } from 'components/@extended/Transitions';
import LoadingButton from './@extended/LoadingButton';
import { ColorProps } from 'types/extended';

interface Props {
  loading?: boolean;
  icon: JSX.Element;
  headerText: string;
  open: boolean;
  subText?: string;
  primaryBtnText: string;
  handleClose: () => void;
  buttonFunction: () => void;
  avatarColor?: ColorProps;
  buttonColor?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
}

export default function AlertAllDowlinkConfirmation({
  loading,
  icon,
  headerText,
  open,
  subText,
  primaryBtnText,
  handleClose,
  buttonFunction,
  avatarColor,
  buttonColor
}: Props) {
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
          <Avatar color={avatarColor} sx={{ width: 72, height: 72, fontSize: '1.75rem' }}>
            {icon}
          </Avatar>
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
            <LoadingButton loading={loading} autoFocus color={buttonColor} fullWidth onClick={() => buttonFunction()} variant="contained">
              {primaryBtnText}
            </LoadingButton>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
