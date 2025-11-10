import { useState } from 'react';

// MATERIAL - UI
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Switch from '@mui/material/Switch';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FlashOnIcon from '@mui/icons-material/FlashOn';
import RefreshIcon from '@mui/icons-material/Refresh';

// THIRD - PARTY
import { Form, FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';

// TYPES
import { FormActions } from 'types/common';
import { SmartSocketCardProps } from 'types/smart-socket';

interface ScheduleFormData {
  enableSchedule: boolean;
  turnOnTime: string;
  turnOffTime: string;
  dailyResetTime: string;
}

const ScheduleForm = ({
  socket,
  closeModal
}: {
  socket: SmartSocketCardProps;
  action: FormActions;
  socketId: string;
  closeModal: (value: boolean) => void;
}) => {
  const [loading, setLoading] = useState<boolean>(false);

  const validationSchema = Yup.object().shape({
    turnOnTime: Yup.string().required('Turn on time is required'),
    turnOffTime: Yup.string().required('Turn off time is required'),
    dailyResetTime: Yup.string()
  });

  const formik = useFormik<ScheduleFormData>({
    initialValues: {
      enableSchedule: true,
      turnOnTime: '08:00',
      turnOffTime: '22:00',
      dailyResetTime: '12:00'
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        setLoading(false);
        setSubmitting(false);
        closeModal(false);
      }, 1000);
    }
  });

  const { values, errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  const formatTimeForPreview = (time: string) => {
    const [hours, minutes] = time.split(':');
    return `${hours}:${minutes}`;
  };

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pb: 1 }}>
            <AccessTimeIcon color="primary" />
            <Typography variant="h4">Schedule Settings</Typography>
          </DialogTitle>

          <Typography variant="subtitle1" color="textSecondary" sx={{ px: 3, pb: 2 }}>
            Configure automatic schedule for {socket.deviceName}
          </Typography>

          <Divider />

          <DialogContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Enable Schedule Section */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h6" gutterBottom>
                      Enable Schedule
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      Automatically control this switch based on time
                    </Typography>
                  </Box>
                  <Switch
                    checked={values.enableSchedule}
                    onChange={(e) => setFieldValue('enableSchedule', e.target.checked)}
                    color="primary"
                  />
                </Box>
              </Grid>

              {values.enableSchedule && (
                <>
                  {/* Turn On/Off Times in Single Row */}
                  <Grid item xs={6}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="turnOnTime" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FlashOnIcon color="success" fontSize="small" />
                        Turn On Time
                      </InputLabel>
                      <TextField
                        fullWidth
                        id="turnOnTime"
                        type="time"
                        {...getFieldProps('turnOnTime')}
                        error={Boolean(touched.turnOnTime && errors.turnOnTime)}
                        helperText={touched.turnOnTime && errors.turnOnTime}
                        sx={{
                          '& .MuiInputBase-input': {
                            fontSize: '1.1rem',
                            fontWeight: 500
                          }
                        }}
                      />
                    </Stack>
                  </Grid>

                  <Grid item xs={6}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="turnOffTime" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <FlashOnIcon color="error" fontSize="small" />
                        Turn Off Time
                      </InputLabel>
                      <TextField
                        fullWidth
                        id="turnOffTime"
                        type="time"
                        {...getFieldProps('turnOffTime')}
                        error={Boolean(touched.turnOffTime && errors.turnOffTime)}
                        helperText={touched.turnOffTime && errors.turnOffTime}
                        sx={{
                          '& .MuiInputBase-input': {
                            fontSize: '1.1rem',
                            fontWeight: 500
                          }
                        }}
                      />
                    </Stack>
                  </Grid>

                  {/* Daily Reset Time */}
                  <Grid item xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="dailyResetTime" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <RefreshIcon color="primary" fontSize="small" />
                        Daily Reset Time (Optional)
                      </InputLabel>
                      <TextField
                        fullWidth
                        id="dailyResetTime"
                        type="time"
                        {...getFieldProps('dailyResetTime')}
                        error={Boolean(touched.dailyResetTime && errors.dailyResetTime)}
                        helperText={touched.dailyResetTime && errors.dailyResetTime}
                        sx={{
                          '& .MuiInputBase-input': {
                            fontSize: '1.1rem',
                            fontWeight: 500
                          }
                        }}
                      />
                      <Typography variant="caption" color="textSecondary">
                        Will turn switch off and on again to reset the connected device
                      </Typography>
                    </Stack>
                  </Grid>

                  {/* Schedule Preview */}
                  <Grid item xs={12}>
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="h6" gutterBottom>
                        Schedule Preview
                      </Typography>
                      <Box sx={{ pl: 2 }}>
                        <Typography variant="body1" sx={{ mb: 0.5 }}>
                          • Turn ON at {formatTimeForPreview(values.turnOnTime)}
                        </Typography>
                        <Typography variant="body1" sx={{ mb: 0.5 }}>
                          • Turn OFF at {formatTimeForPreview(values.turnOffTime)}
                        </Typography>
                        {values.dailyResetTime && (
                          <Typography variant="body1">• Daily reset at {formatTimeForPreview(values.dailyResetTime)}</Typography>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                </>
              )}
            </Grid>
          </DialogContent>

          <Divider />

          <DialogActions sx={{ p: 3, justifyContent: 'flex-end' }}>
            <Stack direction="row" spacing={2}>
              <Button
                variant="outlined"
                onClick={() => {
                  setFieldValue('turnOnTime', '08:00');
                  setFieldValue('turnOffTime', '22:00');
                  setFieldValue('dailyResetTime', '12:00');
                }}
                disabled={isSubmitting}
              >
                Reset to Default
              </Button>
              <Button
                variant="contained"
                type="submit"
                disabled={isSubmitting || loading}
                sx={{
                  bgcolor: 'primary.main',
                  '&:hover': { bgcolor: 'primary.dark' }
                }}
              >
                {loading ? 'Saving...' : 'Save Schedule'}
              </Button>
            </Stack>
          </DialogActions>
        </Form>
      </FormikProvider>
    </>
  );
};

export default ScheduleForm;
