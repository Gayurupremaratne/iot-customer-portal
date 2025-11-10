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

// THIRD - PARTY
import _ from 'lodash';
import { Form, FormikProvider, useFormik } from 'formik';

// ASSETS
import { Trash } from 'iconsax-react';

// TYPES
import { FormActions } from 'types/common';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import LoadingButton from 'components/@extended/LoadingButton';
import AlertZoneDelete from 'components/AlertDeleteModal';
import { ZoneSchema } from './zone-form-validation';
import { CircularProgress } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';
import { Zone } from 'types/zone';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useCreateZone, useDeleteZone, useEditZone } from 'hooks/zone/zone';
import { useParams } from 'next/navigation';

const ZoneForm = ({ zone, action, closeModal }: { zone?: Zone; action: FormActions; closeModal: (value: boolean) => void }) => {
  const createZone = useCreateZone();
  const editZone = useEditZone();
  const deleteZone = useDeleteZone();
  const queryParams = useParams();
  const { id } = queryParams;

  const { data: siteData, isLoading } = useGetSiteByHostName(id as string);
  const getInitialValues = () => {
    let newZone: Zone = {
      name: '',
      siteId: ''
    };

    if (zone && action === FormActions.EDIT) {
      newZone = {
        name: zone.name,
        siteId: siteData?.id as string
      };
    }

    return newZone;
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
  };

  const handleDelete = async () => {
    deleteZone.mutateAsync(zone?.id as string).then(() => {
      setOpenAlert(false);
      closeModal(false);
    });
  };

  const formik = useFormik({
    initialValues: getInitialValues(),
    validationSchema: ZoneSchema,
    enableReinitialize: false,
    onSubmit: async (values, { setSubmitting }) => {
      if (action === FormActions.ADD) {
        createZone.mutateAsync({ name: values.name, siteId: siteData?.id as string }).then(() => {
          closeModal(false);
        });
      } else {
        editZone.mutateAsync({ id: zone?.id as string, payload: { name: values.name, siteId: siteData?.id as string } }).then(() => {
          closeModal(false);
        });
      }
      setSubmitting(false);
    }
  });

  const { errors, touched, handleSubmit, isSubmitting, getFieldProps } = formik;

  if (isLoading) {
    return (
      <Box sx={{ p: 5, height: '35vh' }}>
        <StyledGridOverlay sx={{ height: '35vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit Zone' : 'Add Zone'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid item md={5}>
              <Stack spacing={1}>
                <InputLabel htmlFor="name">Zone Name*</InputLabel>
                <TextField
                  fullWidth
                  id="name"
                  placeholder="Enter Zone Name"
                  {...getFieldProps('name')}
                  error={Boolean(touched.name && errors.name)}
                  helperText={touched.name && errors.name}
                />
              </Stack>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {action === FormActions.EDIT && (
                  <Tooltip placement="top" title="Delete Role">
                    <IconButton color="error" onClick={() => setOpenAlert(true)} size="large">
                      <Trash variant="Bold" />
                    </IconButton>
                  </Tooltip>
                )}
              </Grid>
              <Grid item>
                <Stack alignItems="center" direction="row" spacing={2}>
                  <Button
                    color="error"
                    onClick={() => {
                      closeModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <LoadingButton
                    fullWidth
                    disabled={isSubmitting}
                    loading={action == FormActions.EDIT ? editZone.isPending : createZone.isPending}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {action == FormActions.EDIT && !editZone.isPending ? 'Update' : ''}
                    {action !== FormActions.EDIT && !createZone.isPending ? 'Add' : ''}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
      {action == 'Edit' && zone && (
        <AlertZoneDelete
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${zone.name}?`}
          open={openAlert}
          subText={'You cannot undo this action. All text and information associated with this zone will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};

export default ZoneForm;
