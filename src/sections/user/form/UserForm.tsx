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

// TYPES
import { AutoSuggestProps, FormActions } from 'types/common';
import AlertUserDelete from '../../../components/AlertDeleteModal';
import LoadingButton from 'components/@extended/LoadingButton';
import { UserSchema } from './user-form-validation';
import { RoleType, User } from 'types/user';
import { Autocomplete, Checkbox, ListSubheader } from '@mui/material';
import { Customer, CustomerOption } from 'types/customer';
import { useDeleteUser, useEditUser } from 'hooks/user/user';
import { Invitation } from 'types/invitation';
import { useSendInvitation } from 'hooks/invitation/invitation';
import { Role, RoleParams } from 'types/role';
import { useAuthStore } from 'store/auth';
import { Trash } from 'iconsax-react';
import { enqueueSnackbar } from 'notistack';
import { useCustomerStore } from 'store/customer';
import { useGetRoleByOrgId } from 'hooks/role/role';
import { QueryKeys } from 'types/query-keys';
import { useQueryClient } from '@tanstack/react-query';
import { useGetSiteForFilter } from 'hooks/site/site';
import { SiteFilterParams } from 'types/site';
import { Chip } from '@mui/material';
import { capitalizeFirstLetter } from 'utils/formatter';

interface SiteOptionType {
  label: string;
  identifier: string;
  value: string;
}

// const statusOptions: DropDownProps[] = [
//   { value: 1, label: UserStatus.ACTIVE },
//   { value: 2, label: UserStatus.DISABLED }
// ];

const UserForm = ({
  user,
  action,
  closeModal
}: {
  user?: User | null;
  invitation?: Invitation | null;
  action: FormActions;
  closeModal: (value: boolean) => void;
}) => {
  const sendInvitation = useSendInvitation();
  const editUser = useEditUser();
  const deleteUser = useDeleteUser();
  const { user: loggedInUser } = useAuthStore.getState();
  const { customers } = useCustomerStore.getState();
  const { roles } = useAuthStore.getState();
  const [organization, setOrganization] = useState<string | undefined>(
    user && action === FormActions.EDIT
      ? user.organization?.id
      : !loggedInUser?.organization?.masterOrganization
        ? loggedInUser?.organization?.id
        : ''
  );

  const [loading, setLoading] = useState<boolean>(false);
  const client = useQueryClient();

  const params: SiteFilterParams = {
    limit: 10000
  };

  const { isLoading: loadingSites, data: sitesList } = useGetSiteForFilter(params);

  const [selectedSites, setSelectedSites] = useState<SiteOptionType[]>([]);
  const [groupedSites, setGroupedSites] = useState<SiteOptionType[]>([]);

  useEffect(() => {
    if (sitesList && sitesList?.length > 0) {
      setLoading(true);
      const processedSites = sitesList.map((site: any) => {
        let organizationName = 'Unknown Organization';

        if (Array.isArray(customers) && customers?.length > 0) {
          organizationName = customers.find((customer: Customer) => customer?.id === site.organizationId)?.name || 'Unknown Organization';
        } else if (!_.isEmpty(customers)) {
          organizationName = customers.name || 'Unknown Organization';
        }

        return {
          identifier: organizationName,
          label: site.nickName,
          value: site.hostName || ''
        };
      });

      setGroupedSites(processedSites);

      if (action === FormActions.EDIT) {
        if (user?.role_id === RoleType.root || user?.role_id === RoleType.admin || user?.role_id === RoleType['site-owner']) {
          setSelectedSites(processedSites);
        } else if (action === FormActions.EDIT && user?.UserSiteAccess && user.UserSiteAccess.length > 0) {
          const accessibleSites = processedSites.filter((site) => {
            return user?.UserSiteAccess?.some((access) => {
              if (access.accessType === 'SITE_LEVEL_ACCESS' && access.hostName === site.value) {
                return true;
              }

              if (access.accessType === 'SPECIFIC_ORG_ACCESS' && access.organizationId) {
                const org = customers?.find((customer: Customer) => customer.id === access.organizationId);
                return org?.name === site.identifier;
              }
              return false;
            });
          });
          setSelectedSites(accessibleSites);
        }
      }

      setLoading(false);
    }
  }, [customers, sitesList, user, action]);

  // Functions for sites autocomplete
  const getSites = (): SiteOptionType[] => {
    return groupedSites;
  };

  const getUserInitialValues = () => {
    let newUser: User = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      organizationId: !user?.organization?.masterOrganization ? (user?.organization?.name as string) : '',
      roleId: undefined,
      status: '',
      siteIds: []
    };

    if (user && action === FormActions.EDIT) {
      const { organizationId, role_id } = user;
      let customer;

      if (Array.isArray(customers) && customers?.length > 0) {
        customer = customers?.find((customer: Customer) => customer.id === organizationId);
      } else if (customers && Object.keys(customers).length !== 0) {
        customer = customers;
      }

      const role = roles?.find((role: Role) => role.id === role_id);

      newUser = {
        ...user,
        roleId: role?.id?.toString(),
        organizationId: customer?.id as string
      };
    }

    return newUser;
  };

  const getInvitationInitialValues = () => {
    const newInvitation: Invitation = {
      firstName: '',
      lastName: '',
      email: '',
      roleId: undefined,
      organizationId: !loggedInUser?.organization?.masterOrganization ? loggedInUser?.organization?.id : '',
      siteIds: []
    };

    return newInvitation;
  };

  const roleParams: RoleParams = {
    pageNumber: 1,
    perPage: 1000,
    organizationId: organization
  };

  const { isLoading: loadingRoles, data: roleData } = useGetRoleByOrgId(roleParams);

  const getRoles = (): AutoSuggestProps[] => {
    const roles = roleData?.data || [];
    return roles
      .map(({ id, name }: Role) => ({
        id: id!.toString(),
        label: capitalizeFirstLetter(name)
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
  };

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
    const data = {
      email: user?.email
    };
    deleteUser.mutateAsync({ id: user?.id as string, payload: data }).then(() => {
      setOpenAlert(false);
      closeModal(false);
    });
  };

  const isUserAllowed = (userId: string, roleId: number) => {
    return userId == loggedInUser?.id && roleId !== loggedInUser.role_id;
  };

  const getUserRole = (roleId: string) => {
    return roleData?.data.find((role: Role) => role.id?.toString() === roleId?.toString())?.id;
  };

  const getSelectedRole = (roleId: string | number | undefined): AutoSuggestProps | null => {
    if (!roleId) {
      return null;
    }
    return getRoles().find((role) => role.id === roleId?.toString()) || null;
  };

  const formik = useFormik({
    initialValues: user ? getUserInitialValues() : getInvitationInitialValues(),
    validationSchema: UserSchema,
    enableReinitialize: true,
    onSubmit: async (values, { setSubmitting }) => {
      const { organizationId } = values;
      let customer;

      if (Array.isArray(customers) && customers?.length > 0) {
        customer = customers?.find((customer: Customer) => customer.id === organizationId);
      } else if (customers && Object.keys(customers).length !== 0) {
        customer = customers;
      }

      if (action === FormActions.ADD) {
        const formData: Invitation = {
          ...values,
          organizationId: !loggedInUser?.organization?.masterOrganization
            ? (loggedInUser?.organization?.id as string)
            : (customer?.id as string),
          roleId: Number(values.roleId),
          siteIds: selectedSites.map((site) => site.value) || []
        };
        sendInvitation.mutateAsync(formData).then(() => {
          closeModal(false);
        });
      } else if (user) {
        const { id, email, firstName, lastName, status, roleId } = values;

        const isAllowed = isUserAllowed(id as string, Number(roleId));
        if (isAllowed) {
          enqueueSnackbar('You are not permitted to update your role', { variant: 'error' });
          setSubmitting(false);
          return;
        }

        const formdata: User = {
          organizationId: !loggedInUser?.organization?.masterOrganization
            ? (loggedInUser?.organization?.id as string)
            : (customer?.id as string),
          firstName: firstName,
          lastName: lastName,
          status: status,
          email: email,
          roleId: Number(values.roleId),
          siteIds: selectedSites.map((site) => site.value) || []
        };

        editUser.mutateAsync({ id: user?.id as string, payload: formdata }).then(() => {
          closeModal(false);
        });
      }
      setSubmitting(false);
    }
  });

  const { values, errors, touched, handleSubmit, isSubmitting, getFieldProps, setFieldValue } = formik;

  // Update form values when selectedSites changes
  useEffect(() => {
    setFieldValue(
      'siteIds',
      selectedSites.map((site) => site.value)
    );
  }, [selectedSites, setFieldValue]);

  const disableEditingUnauthorizedUsers = () => {
    return (
      ![RoleType.admin, RoleType.root].includes(loggedInUser?.role_id as unknown as RoleType) &&
      [RoleType.admin, RoleType.root].includes(user?.role_id as unknown as RoleType)
    );
  };

  const disableEditingSelf = () => {
    return loggedInUser?.id === user?.id;
  };

  const handleSiteChange = (event: any, value: SiteOptionType[]) => {
    setSelectedSites(value);
  };

  const isSiteGroupSelected = (group: string) => {
    const allGroupOptions = getSites().filter((option) => option.identifier === group);
    const selectedGroupOptions = selectedSites.filter((option) => option.identifier === group);
    return selectedGroupOptions.length === allGroupOptions.length;
  };

  const isSiteGroupIndeterminate = (group: string) => {
    const allGroupOptions = getSites().filter((option) => option.identifier === group);
    const selectedGroupOptions = selectedSites.filter((option) => option.identifier === group);
    return selectedGroupOptions.length > 0 && selectedGroupOptions.length < allGroupOptions.length;
  };

  const handleSiteSelectAll = (group: string) => {
    const allGroupOptions = groupedSites.filter((option) => option.identifier === group);
    if (isSiteGroupSelected(group)) {
      setSelectedSites((prev) => prev.filter((option) => option.identifier !== group));
    } else {
      setSelectedSites((prev) => [...prev, ...allGroupOptions.filter((option) => !prev.some((o) => o.label === option.label))]);
    }
  };

  const handleSelectAllSites = () => {
    if (selectedSites.length === groupedSites.length) {
      setSelectedSites([]);
    } else {
      setSelectedSites([...groupedSites]);
    }
  };

  const isAllSitesSelected = () => {
    return groupedSites.length > 0 && selectedSites.length === groupedSites.length;
  };

  const isAllSitesIndeterminate = () => {
    return selectedSites.length > 0 && selectedSites.length < groupedSites.length;
  };

  const handleSiteClick = (option: SiteOptionType) => {
    setSelectedSites((prev) =>
      prev.some((selectedOption) => selectedOption.label === option.label)
        ? prev.filter((selectedOption) => selectedOption.label !== option.label)
        : [...prev, option]
    );
  };

  return (
    <>
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <DialogTitle>{action == FormActions.EDIT ? 'Edit User' : 'Invite User'}</DialogTitle>
          <Divider />
          <DialogContent sx={{ p: 2.5 }}>
            <Grid container spacing={3}>
              <Grid item md={10} sx={{ marginLeft: { xs: '5px', md: '10px', lg: '25px', xl: '35px' } }} xs={12}>
                <Grid container spacing={3}>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="firstName">First Name*</InputLabel>
                      <TextField
                        fullWidth
                        id="firstName"
                        placeholder="Enter First Name"
                        {...getFieldProps('firstName')}
                        error={Boolean(touched.firstName && errors.firstName)}
                        helperText={touched.firstName && errors.firstName}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="lastName">Last Name*</InputLabel>
                      <TextField
                        fullWidth
                        id="lastName"
                        placeholder="Enter Last Name"
                        {...getFieldProps('lastName')}
                        error={Boolean(touched.lastName && errors.lastName)}
                        helperText={touched.lastName && errors.lastName}
                      />
                    </Stack>
                  </Grid>
                  <Grid item sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="email">Email*</InputLabel>
                      <TextField
                        fullWidth
                        id="email"
                        disabled={action === FormActions.EDIT}
                        placeholder="Enter Email"
                        {...getFieldProps('email')}
                        error={Boolean(touched.email && errors.email)}
                        helperText={touched.email && errors.email}
                      />
                    </Stack>
                  </Grid>
                  {loggedInUser?.organization?.masterOrganization && customers?.length && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="customer">Organization*</InputLabel>
                        <Autocomplete
                          fullWidth
                          id="customer"
                          options={getOrganizations()}
                          value={getOrganizations().find((option) => option.id === values.organizationId) || null}
                          disabled={
                            !loggedInUser?.organization?.masterOrganization || disableEditingUnauthorizedUsers() || disableEditingSelf()
                          }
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
                            if (newValue) {
                              setFieldValue('organizationId', newValue?.id);
                              setFieldValue('roleId', '');
                              setOrganization(newValue?.id);
                              client.invalidateQueries({ queryKey: [QueryKeys.ROLE_BY_ORG_ID, newValue?.id] });
                            } else {
                              setFieldValue('organizationId', '');
                              setFieldValue('roleId', '');
                              setOrganization('');
                            }
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              error={Boolean(touched.organizationId && errors.organizationId)}
                              helperText={touched.organizationId && errors.organizationId}
                              placeholder="Select Organization"
                            />
                          )}
                        />
                      </Stack>
                    </Grid>
                  )}

                  <Grid item md={12} sm={6} xs={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="role">User Role*</InputLabel>
                      <Autocomplete
                        fullWidth
                        id="role"
                        options={getRoles()}
                        disabled={(FormActions.EDIT && disableEditingUnauthorizedUsers()) || disableEditingSelf()}
                        loading={loadingRoles}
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
                        {...getFieldProps('roleId')}
                        value={organization ? getSelectedRole(values.roleId) : null}
                        onChange={(event, newValue) => {
                          if (newValue && !Array.isArray(newValue)) {
                            setFieldValue('roleId', newValue.id);
                          } else {
                            setFieldValue('roleId', null);
                          }
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            error={Boolean(touched.roleId && errors.roleId)}
                            helperText={touched.roleId && errors.roleId}
                            placeholder="Select Role"
                            InputProps={{
                              ...params.InputProps,
                              endAdornment: <>{params.InputProps.endAdornment}</>
                            }}
                          />
                        )}
                      />
                    </Stack>
                  </Grid>

                  {values.roleId &&
                    getUserRole(values.roleId as string) !== RoleType.root &&
                    getUserRole(values.roleId as string) !== RoleType.admin &&
                    getUserRole(values.roleId as string) !== RoleType['site-owner'] && (
                      <Grid item md={12} sm={6} xs={12}>
                        <Stack spacing={1}>
                          <InputLabel htmlFor="sites">Sites* (Select sites to assign to this user)</InputLabel>
                          <Autocomplete
                            multiple
                            fullWidth
                            id="sites-autocomplete"
                            loading={loadingSites || loading}
                            options={groupedSites.sort((a, b) => a.identifier.localeCompare(b.identifier))}
                            groupBy={(option) => option.identifier}
                            disableCloseOnSelect
                            getOptionLabel={(option) => option.label}
                            slotProps={{
                              popper: {
                                placement: 'bottom-start'
                              }
                            }}
                            renderOption={(props, option) => {
                              const selected = selectedSites.some((selectedOption) => selectedOption.label === option.label);
                              return (
                                <li {...props} onClick={() => handleSiteClick(option)}>
                                  <Checkbox style={{ marginRight: 25 }} checked={selected} />
                                  {option.label}
                                </li>
                              );
                            }}
                            renderGroup={(params) => (
                              <div key={params.key}>
                                <ListSubheader
                                  component="div"
                                  onClick={() => handleSiteSelectAll(params.group)}
                                  sx={{ fontWeight: 'bold' }}
                                >
                                  <Checkbox
                                    indeterminate={isSiteGroupIndeterminate(params.group)}
                                    checked={isSiteGroupSelected(params.group)}
                                  />
                                  {params.group}
                                </ListSubheader>
                                {params.children}
                              </div>
                            )}
                            ListboxComponent={(props) => (
                              <div {...props}>
                                <ListSubheader
                                  component="div"
                                  onClick={handleSelectAllSites}
                                  sx={{
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    backgroundColor: 'primary.light',
                                    color: 'white'
                                  }}
                                >
                                  <Checkbox
                                    indeterminate={isAllSitesIndeterminate()}
                                    checked={isAllSitesSelected()}
                                    sx={{ color: 'white' }}
                                  />
                                  All Sites
                                </ListSubheader>
                                {props.children}
                              </div>
                            )}
                            value={selectedSites}
                            onChange={handleSiteChange}
                            renderTags={(value, getTagProps) =>
                              value.map((option, index) => {
                                const tagProps = getTagProps({ index });
                                return <Chip {...tagProps} key={option.value} label={option.label} sx={{ maxWidth: 50 }} />;
                              })
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                placeholder="Select Sites"
                                error={Boolean(touched.siteIds && errors.siteIds)}
                                helperText={touched.siteIds && errors.siteIds}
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
                    )}
                  {/* {user && action === FormActions.EDIT && (
                    <Grid item sm={6} xs={12}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="status">Status*</InputLabel>
                        <FormControl fullWidth>
                          <Select
                            displayEmpty
                            id="status"
                            {...getFieldProps('status')}
                            input={<OutlinedInput error={Boolean(touched.status && errors.status)} id="status" />}
                            onChange={(event: SelectChangeEvent<string>) => setFieldValue('status', event.target.value)}
                            renderValue={(selected) => {
                              if (!selected) {
                                return <Typography color="#9E9E9E">Select Status</Typography>;
                              }

                              const selectedType = statusOptions.filter((item) => item.label === selected);
                              return (
                                <Typography variant="subtitle2">
                                  {selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined}{' '}
                                </Typography>
                              );
                            }}
                          >
                            {statusOptions.map((column: DropDownProps) => (
                              <MenuItem key={column.value} value={column.label}>
                                <ListItemText primary={capitalizeFirstLetter(column.label)} />
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {touched.status && errors.status && (
                          <FormHelperText error id="standard-weight-helper-text-email-login" sx={{ pl: 1 }}>
                            {errors.status}
                          </FormHelperText>
                        )}
                      </Stack>
                    </Grid>
                  )}*/}
                </Grid>
              </Grid>
            </Grid>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ p: 2.5 }}>
            <Grid alignItems="center" container justifyContent="space-between">
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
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
                      loading={action == FormActions.EDIT ? editUser.isPending : sendInvitation.isPending}
                      loadingPosition="end"
                      type="submit"
                      variant="contained"
                    >
                      {action == FormActions.EDIT && !editUser.isPending ? 'Update' : ''}
                      {action == FormActions.ADD && !sendInvitation.isPending ? 'Invite User' : ''}
                    </LoadingButton>
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          </DialogActions>
        </Form>
      </FormikProvider>
      {action == 'Edit' && user && (
        <AlertUserDelete
          buttonFunction={() => handleDelete()}
          handleClose={handleAlertClose}
          icon={<Trash />}
          headerText={`Are you sure you want to delete ${user?.firstName} ${user?.lastName}?`}
          open={openAlert}
          subText={'You cannot undo this action. All text and information associated with this user will be permanently deleted.'}
          primaryBtnText={'Delete'}
        />
      )}
    </>
  );
};

export default UserForm;
