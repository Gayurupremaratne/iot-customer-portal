import { useEffect, useState } from 'react';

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
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import LoadingButton from 'components/@extended/LoadingButton';
import { useCreateRole, useDeleteRole, useEditRole, useGetPermissions, useGetRoleById } from 'hooks/role/role';
import { Role } from 'types/role';
import { RoleSchema } from './role-form-validation';
import { Autocomplete, Checkbox, CircularProgress, FormHelperText, ListSubheader } from '@mui/material';
import { StyledGridOverlay } from '@components/third-party';
import { Chip } from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import { Permission } from 'types/user-permissions';
import { Customer, CustomerOption } from 'types/customer';
import { useAuthStore } from 'store/auth';
import AlertDeleteModal from '../../../components/AlertDeleteModal';
import { useCustomerStore } from 'store/customer';

interface OptionType {
  label: string;
  identifier: string;
  value: number;
}

const RoleForm = () => {
  const params = useParams();
  const { id } = params;
  const [loading, setLoading] = useState<boolean | null>(null);
  const createRole = useCreateRole();
  const editRole = useEditRole();
  const deleteRole = useDeleteRole();
  const [selectedOptions, setSelectedOptions] = useState<OptionType[]>([]);
  const router = useRouter();
  const { data, isFetching, isLoading } = useGetPermissions();
  const { user } = useAuthStore.getState();
  const { customers } = useCustomerStore.getState();
  const [initialValues, setInitialValues] = useState<Role>({
    name: '',
    permissionIds: undefined,
    organizationId: !user?.organization?.masterOrganization ? (user?.organization?.name as string) : ''
  });

  const { data: roleData, isLoading: isRoleLoading, isFetching: isRoleFetching } = useGetRoleById(id as string, !_.isNil(id));

  useEffect(() => {
    if (isRoleFetching || isRoleLoading || isFetching || isLoading) {
      setLoading(true);
    } else {
      setLoading(false);
    }
  }, [isRoleFetching, isRoleLoading, isFetching, isLoading]);

  useEffect(() => {
    setFieldValue('permissionIds', selectedOptions);
  }, [selectedOptions]);

  const getPermissions = () => {
    if (data && data?.data?.length > 0) {
      const permissions = data?.data?.map((data) => {
        return {
          identifier: data.subject,
          label: data.permissionName,
          value: data.id
        };
      });
      return permissions as OptionType[];
    }
    return [];
  };

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: RoleSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const customer = customers?.find((customer: Customer) => customer.id === values.organizationId);

      const formData: Role = {
        name: values.name,
        permissionIds: data?.data
          ?.filter((permission: Permission) => {
            return selectedOptions?.some((selectedPermission: OptionType) => {
              return permission.id === selectedPermission.value;
            });
          })
          .map((permission: Permission) => {
            return { permissionId: permission.id };
          }),
        organizationId: user?.organization?.masterOrganization ? (customer?.id as string) : (user?.organization?.id as string)
      };
      if (_.isNil(id)) {
        createRole.mutateAsync(formData).then(() => {
          router.back();
        });
      } else {
        editRole.mutateAsync({ id: Number(roleData?.id), payload: formData }).then(() => {
          router.back();
        });
      }
      setSubmitting(false);
    }
  });

  useEffect(() => {
    if (_.isNil(id) && data && data.data.length > 0) {
      // access portal & view organization permissions will be selected by default
      const initialSelectedOptions = getPermissions().filter((option) => option.value === 2 || option.value === 11);
      setSelectedOptions(initialSelectedOptions);
    }
  }, [data]);

  useEffect(() => {
    if (id && data && data.data.length > 0 && loading === false) {
      const customer = customers?.find((customer: Customer) => customer.id === roleData?.organizationId);
      const permissions = getPermissions()?.filter((permission: OptionType) => {
        return roleData?.RolePermission?.some((selectedPermission: Permission) => {
          return permission.value === Number(selectedPermission.permissionId);
        });
      });
      setSelectedOptions([...permissions]);

      setInitialValues({
        name: roleData?.name as string,
        permissionIds: [...permissions],
        organizationId: !user?.organization?.masterOrganization ? (user?.organization?.name as string) : (customer?.id as string)
      });
    }
  }, [loading]);

  const getOrganizations = () => {
    if (Array.isArray(customers) && customers?.length > 0) {
      const customerList = customers?.map((data: Customer) => {
        return {
          id: data.id,
          label: `${data.name + '-' + data.groupId}`
        };
      });

      customerList.sort((a, b) => a.label.localeCompare(b.label));

      return customerList as CustomerOption[];
    }
    return [];
  };

  const [openAlert, setOpenAlert] = useState(false);

  const handleAlertClose = () => {
    setOpenAlert(!openAlert);
  };

  const handleDelete = async () => {
    deleteRole.mutateAsync(Number(roleData?.id)).then(() => {
      setOpenAlert(false);
      router.back();
    });
  };

  const { values, errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  if (loading) {
    return (
      <Box sx={{ p: 5, height: '55vh' }}>
        <StyledGridOverlay sx={{ height: '55vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  const handleOptionChange = (event: any, value: OptionType[]) => {
    setSelectedOptions(value);
  };

  const isGroupSelected = (group: string) => {
    const allGroupOptions = getPermissions().filter((option) => option.identifier === group);
    const selectedGroupOptions = selectedOptions.filter((option) => option.identifier === group);
    return selectedGroupOptions.length === allGroupOptions.length;
  };

  const isGroupIndeterminate = (group: string) => {
    const allGroupOptions = getPermissions().filter((option) => option.identifier === group);
    const selectedGroupOptions = selectedOptions.filter((option) => option.identifier === group);
    return selectedGroupOptions.length > 0 && selectedGroupOptions.length < allGroupOptions.length;
  };

  const handleSelectAll = (group: string) => {
    const allGroupOptions = getPermissions().filter((option) => option.identifier === group);
    if (isGroupSelected(group)) {
      setSelectedOptions((prev) => prev.filter((option) => option.identifier !== group));
    } else {
      setSelectedOptions((prev) => [...prev, ...allGroupOptions.filter((option) => !prev.some((o) => o.label === option.label))]);
    }
  };

  const handleOptionClick = (option: OptionType) => {
    setSelectedOptions((prev) =>
      prev.some((selectedOption) => selectedOption.label === option.label)
        ? prev.filter((selectedOption) => selectedOption.label !== option.label)
        : [...prev, option]
    );
  };

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{!_.isNil(id) ? 'Edit Role' : 'Add Role'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item md={10} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="name">Role Name*</InputLabel>
                      <TextField
                        fullWidth
                        id="name"
                        placeholder="Enter Role Name"
                        {...getFieldProps('name')}
                        error={Boolean(touched.name && errors.name)}
                      />
                      {touched.name && errors.name && (
                        <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                          {errors.name}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  {user?.organization?.masterOrganization && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="customer">Organization*</InputLabel>
                        <Autocomplete
                          fullWidth
                          id="customer"
                          options={getOrganizations()}
                          value={getOrganizations().find((option) => option.id === values.organizationId) || null}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              p: 0.8
                            },
                            '& .MuiAutocomplete-tag': {
                              bgcolor: 'primary.lighter',
                              border: '1px solid',
                              borderColor: 'primary.light',
                              '& .MuiSvgIcon-root': {
                                color: 'primary.main',
                                '&:hover': {
                                  color: 'primary.dark'
                                }
                              }
                            }
                          }}
                          onChange={(event, newValue) => {
                            setFieldValue('organizationId', newValue?.id);
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder="Select Organization"
                              error={Boolean(touched.organizationId && errors.organizationId)}
                            />
                          )}
                        />
                        {touched.organizationId && errors.organizationId && (
                          <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                            {errors.organizationId}
                          </FormHelperText>
                        )}
                      </Stack>
                    </Grid>
                  )}
                </Grid>
                <Grid item paddingTop={2}>
                  <Stack spacing={1}>
                    <InputLabel htmlFor="permissions">
                      Permissions* (Access portal and View organization permissions will be selected by default)
                    </InputLabel>
                    <Autocomplete
                      multiple
                      fullWidth
                      id="combined-autocomplete"
                      options={getPermissions().sort((a, b) => -b.identifier.localeCompare(a.identifier))}
                      groupBy={(option) => option.identifier}
                      disableCloseOnSelect
                      getOptionLabel={(option) => option.label}
                      slotProps={{
                        popper: {
                          placement: 'bottom-start'
                        }
                      }}
                      renderOption={(props, option) => {
                        const selected = selectedOptions.some((selectedOption) => selectedOption.label === option.label);
                        return (
                          <li {...props} onClick={() => handleOptionClick(option)}>
                            <Checkbox style={{ marginRight: 25 }} checked={selected} />
                            {option.label}
                          </li>
                        );
                      }}
                      renderGroup={(params) => (
                        <div key={params.key}>
                          <ListSubheader component="div" onClick={() => handleSelectAll(params.group)} sx={{ fontWeight: 'bold' }}>
                            <Checkbox indeterminate={isGroupIndeterminate(params.group)} checked={isGroupSelected(params.group)} />
                            {params.group}
                          </ListSubheader>
                          {params.children}
                        </div>
                      )}
                      value={selectedOptions}
                      onChange={handleOptionChange}
                      renderTags={(value, getTagProps) =>
                        value.map((option, index) => {
                          const tagProps = getTagProps({ index });
                          return <Chip {...tagProps} key={option.value} label={option.label} sx={{ maxWidth: 50 }} />;
                        })
                      }
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          placeholder="Select permissions"
                          error={Boolean(touched.permissionIds && errors.permissionIds)}
                          helperText={touched.permissionIds && errors.permissionIds}
                          sx={{
                            maxHeight: 250,
                            '& .MuiInputBase-root': {
                              display: 'flex',
                              flexWrap: 'wrap',
                              overflowY: 'auto',
                              height: 150
                            }
                          }}
                        />
                      )}
                    />
                  </Stack>
                </Grid>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item>
                {!_.isNil(id) && (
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
                      router.back();
                    }}
                  >
                    Back
                  </Button>
                  <LoadingButton
                    fullWidth
                    disabled={isSubmitting}
                    loading={!_.isNil(id) ? editRole.isPending : createRole.isPending}
                    loadingPosition="end"
                    type="submit"
                    variant="contained"
                  >
                    {!_.isNil(id) && !editRole.isPending ? 'Update' : ''}
                    {_.isNil(id) && !createRole.isPending ? 'Add' : ''}
                  </LoadingButton>
                </Stack>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
      {!_.isNil(id) && roleData?.name && (
        <AlertDeleteModal
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${roleData?.name}?`}
          subText={'You cannot undo this action. All text and information associated with this role will be permanently deleted.'}
          primaryBtnText={'Delete'}
          open={openAlert}
        />
      )}
    </>
  );
};

export default RoleForm;
