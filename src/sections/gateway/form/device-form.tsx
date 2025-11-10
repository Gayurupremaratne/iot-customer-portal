import { Form, FormikProvider, useFormik } from 'formik';
import { useCreateGateway } from 'hooks/lorawan/lorawan';
import { Button, Divider, Grid, Stack, TextField, InputLabel, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import LoadingButton from 'components/@extended/LoadingButton';
import { MyMap } from './mapcomp';
import { useParams } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

const GatewayForm = ({ closeModal }: { closeModal: (value: boolean) => void }) => {
  const { user } = useAuthStore();
  const params = useParams();
  const { id } = params;

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const createGateway = useCreateGateway(logActivityChange);

  const initialValues = {
    description: '',
    gatewayId: '',
    name: id || '',
    statsInterval: 30,
    location: {
      accuracy: 0,
      altitude: 0,
      latitude: 42.26,
      longitude: -71.61,
      source: 'pigeon-maps'
    },
    metadata: {
      additionalProp1: '',
      additionalProp2: ''
    },
    tags: {
      additionalProp1: '',
      additionalProp2: ''
    }
  };

  const formik = useFormik({
    initialValues,
    onSubmit: async (values, { setSubmitting }) => {
      const payload = {
        description: values.description,
        gatewayId: values.gatewayId,
        name: values.name,
        statsInterval: values.statsInterval,
        location: {
          accuracy: values.location.accuracy,
          altitude: values.location.altitude,
          latitude: values.location.latitude,
          longitude: values.location.longitude,
          source: values.location.source
        },
        metadata: {
          additionalProp1: values.metadata.additionalProp1,
          additionalProp2: values.metadata.additionalProp2
        },
        tags: {
          additionalProp1: values.tags.additionalProp1,
          additionalProp2: values.tags.additionalProp2
        }
      };

      if (user) {
        await createGateway.mutateAsync({ user, payload, description: `Create gateway ${values.name}` });
      }

      setSubmitting(false);
      closeModal(false);
    }
  });

  const { handleSubmit, getFieldProps, isSubmitting, setFieldValue, values, errors, touched } = formik;

  return (
    <FormikProvider value={formik}>
      <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
        <DialogTitle>Create Gateway</DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 2.5 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="description">Description*</InputLabel>
                <TextField
                  fullWidth
                  id="description"
                  placeholder="Enter Description"
                  {...getFieldProps('description')}
                  error={Boolean(touched.description && errors.description)}
                  helperText={touched.description && errors.description}
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="gatewayId">Gateway ID*</InputLabel>
                <TextField
                  fullWidth
                  id="gatewayId"
                  placeholder="Enter Gateway ID"
                  {...getFieldProps('gatewayId')}
                  error={Boolean(touched.gatewayId && errors.gatewayId)}
                  helperText={touched.gatewayId && errors.gatewayId}
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="name">Gateway Name*</InputLabel>
                <TextField
                  fullWidth
                  id="name"
                  disabled
                  placeholder="Enter Gateway Name"
                  {...getFieldProps('name')}
                  error={Boolean(touched.name && errors.name)}
                  helperText={touched.name && errors.name}
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="statsInterval">Stats Interval (seconds)*</InputLabel>
                <TextField
                  fullWidth
                  id="statsInterval"
                  placeholder="Enter Stats Interval"
                  type="number"
                  {...getFieldProps('statsInterval')}
                  error={Boolean(touched.statsInterval && errors.statsInterval)}
                  helperText={touched.statsInterval && errors.statsInterval}
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Stack spacing={1}>
                <InputLabel>Gateway Location</InputLabel>
                <MyMap
                  anchor={[values.location.latitude, values.location.longitude]}
                  setAnchor={(newCoords) =>
                    setFieldValue('location', {
                      ...values.location,
                      latitude: newCoords[0],
                      longitude: newCoords[1]
                    })
                  }
                />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel htmlFor="metadata.additionalProp1">Metadata 1</InputLabel>
                <TextField
                  fullWidth
                  id="metadata.additionalProp1"
                  placeholder="Enter Metadata Prop 1"
                  {...getFieldProps('metadata.additionalProp1')}
                />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel htmlFor="metadata.additionalProp2">Metadata 2</InputLabel>
                <TextField
                  fullWidth
                  id="metadata.additionalProp2"
                  placeholder="Enter Metadata Prop 2"
                  {...getFieldProps('metadata.additionalProp2')}
                />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel htmlFor="tags.additionalProp1">Tag 1</InputLabel>
                <TextField fullWidth id="tags.additionalProp1" placeholder="Enter Tag Prop 1" {...getFieldProps('tags.additionalProp1')} />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Stack spacing={1}>
                <InputLabel htmlFor="tags.additionalProp2">Tag 2</InputLabel>
                <TextField fullWidth id="tags.additionalProp2" placeholder="Enter Tag Prop 2" {...getFieldProps('tags.additionalProp2')} />
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2.5 }}>
          <Stack direction="row" spacing={2}>
            <Button color="error" onClick={() => closeModal(false)}>
              Cancel
            </Button>
            <LoadingButton disabled={isSubmitting} loading={isSubmitting} type="submit" variant="contained">
              Create Gateway
            </LoadingButton>
          </Stack>
        </DialogActions>
      </Form>
    </FormikProvider>
  );
};

export default GatewayForm;
