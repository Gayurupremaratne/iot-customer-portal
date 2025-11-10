import { useState } from 'react';

// MATERIAL - UI
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import RefreshIcon from '@mui/icons-material/Refresh';

// THIRD - PARTY
import { Form, FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';

// TYPES
import { FormActions } from 'types/common';
import { SmartSocketCardProps, SmartSocketDownlinkParams } from 'types/smart-socket';
import { useSendSingleDownlink } from 'hooks/smart-socket/smart-socket';
import { SMART_SOCKET_COMMANDS } from 'views/smart-socket/constants/downlink-commands';

interface DelayFormData {
  delayDuration: number;
}

const DelayForm = ({
  socket,
  applicationId,
  closeModal
}: {
  socket: SmartSocketCardProps;
  action: FormActions;
  applicationId: string;
  closeModal: (value: boolean) => void;
}) => {
  const sendSingleDownlink = useSendSingleDownlink();
  const [loading, setLoading] = useState<boolean>(false);

  const validationSchema = Yup.object().shape({
    delayDuration: Yup.number()
      .typeError('Delay duration must be a number')
      .min(1, 'Delay must be at least 1 minute')
      .max(1440, 'Delay cannot exceed 24 hours (1440 minutes)')
      .required('Delay duration is required')
  });

  const formik = useFormik<DelayFormData>({
    initialValues: {
      delayDuration: 5
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);
      setSubmitting(true);
      try {
        const payload: SmartSocketDownlinkParams = {
          devEUI: socket.deviceEui,
          applicationId: applicationId,
          command: SMART_SOCKET_COMMANDS.DELAY_TASK,
          delay: values.delayDuration * 60
        };
        sendSingleDownlink.mutate({ payload });
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
        setSubmitting(false);
        closeModal(false);
      }
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps } = formik;

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <RefreshIcon color="primary" />
            <Typography variant="h4">Delayed Restart</Typography>
          </DialogTitle>

          <Typography variant="subtitle1" color="textSecondary" sx={{ px: 3, pb: 2 }}>
            Set a delay before the device restarts (turns off then back on)
          </Typography>

          <Divider />

          <DialogContent sx={{ p: 3 }}>
            <Stack spacing={2}>
              <InputLabel htmlFor="delayDuration" sx={{ fontWeight: 500 }}>
                Delay Duration (minutes)
              </InputLabel>
              <TextField
                fullWidth
                id="delayDuration"
                type="number"
                inputProps={{ min: 1, max: 1440 }}
                {...getFieldProps('delayDuration')}
                error={Boolean(touched.delayDuration && errors.delayDuration)}
                helperText={touched.delayDuration && errors.delayDuration}
                sx={{
                  '& .MuiInputBase-input': {
                    fontSize: '1.1rem',
                    fontWeight: 500,
                    textAlign: 'left'
                  }
                }}
              />
            </Stack>
          </DialogContent>

          <Divider />

          <DialogActions sx={{ p: 3, justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              type="submit"
              disabled={isSubmitting || loading}
              sx={{
                bgcolor: 'primary.main',
                '&:hover': { bgcolor: 'primary.dark' },
                minWidth: 200
              }}
            >
              {loading ? 'Restarting...' : 'Restart'}
            </Button>
          </DialogActions>
        </Form>
      </FormikProvider>
    </>
  );
};

export default DelayForm;
