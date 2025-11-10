'use client';

import { Autocomplete, Button, Card, CircularProgress, Switch, TextField, Typography, useTheme } from '@mui/material';
import { Form, FormikProvider, useFormik } from 'formik';
import {
  useAddRefrigeratorConfiguration,
  useRefrigeratorConfiguration,
  useUpdateRefrigeratorConfiguration
} from 'hooks/refridgerator/refrigerator';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useGetUser } from 'hooks/user/user';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { RefrigeratorConfigFormValues } from 'types/refrigerator-config';
import { User } from 'types/user';
import { ConfigurationSchema } from './validations/configuration.validation';

const defaultValues: RefrigeratorConfigFormValues = {
  emailEnabledUserIds: [],
  smsEnabledUserIds: [],
  isEmailEnabled: false,
  isSMSEnabled: false,
  upperThreshold: 0,
  lowerThreshold: 0,
  upperThresholdBuffer: 0,
  lowerThresholdBuffer: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  hostName: ''
};

const ConfigurationForm = () => {
  const { id: hostName } = useParams();

  const { data: siteData, isLoading: siteDataLoading } = useGetSiteByHostName(hostName.toString());

  const { data: ConfigData, isLoading } = useRefrigeratorConfiguration(hostName.toString());

  const { mutateAsync: create, isPending: isCreatePending } = useAddRefrigeratorConfiguration(hostName.toString());

  const { mutateAsync: update, isPending: isUpdatePending } = useUpdateRefrigeratorConfiguration(hostName.toString());

  const formik = useFormik({
    initialValues: ConfigData ?? { ...defaultValues, hostName: hostName.toString() },
    validationSchema: ConfigurationSchema,
    onSubmit: (values) => {
      if (ConfigData?.id) {
        update({
          ...values,
          emailEnabledUserIds: emailEnabledUserIds,
          smsEnabledUserIds: smsEnabledUserIds,
          id: ConfigData.id,
          updatedAt: new Date().toISOString()
        });
      } else {
        create({ ...values, emailEnabledUserIds: emailEnabledUserIds, smsEnabledUserIds: smsEnabledUserIds });
      }
    }
  });

  const { errors, touched, handleSubmit, getFieldProps, setFieldValue, values } = formik;

  const theme = useTheme();
  const mode = theme.palette.mode;

  const { data: userData, isLoading: userDataLoading } = useGetUser({
    pageNumber: 1,
    perPage: 1000,
    sortBy: 'firstName',
    organizationId: siteData?.organizationId,
    enabled: !!siteData?.organizationId
  });

  const { data: userDataEmail, isLoading: userDataEmailLoading } = useGetUser({
    pageNumber: 1,
    perPage: 1000,
    sortBy: 'email',
    organizationId: siteData?.organizationId,
    enabled: !!siteData?.organizationId
  });

  const [emailEnabledUserIds, setEmailEnabledUserIds] = useState<string[]>([]);
  const [smsEnabledUserIds, setSmsEnabledUserIds] = useState<string[]>([]);

  const handleEmailChange = (event: React.SyntheticEvent, value: User[]) => {
    setEmailEnabledUserIds(value.map((user) => user.id ?? ''));
    setFieldValue(
      'emailEnabledUserIds',
      value.map((user) => user.id)
    );
  };

  const handlePhoneChange = (event: React.SyntheticEvent, value: User[]) => {
    setSmsEnabledUserIds(value.map((user) => user.id ?? ''));
    setFieldValue(
      'smsEnabledUserIds',
      value.map((user) => user.id)
    );
  };

  const handleCancel = () => {
    if (ConfigData) {
      setEmailEnabledUserIds(ConfigData.emailEnabledUserIds ?? []);
      setSmsEnabledUserIds(ConfigData.smsEnabledUserIds ?? []);
      setFieldValue('upperThreshold', ConfigData.upperThreshold);
      setFieldValue('lowerThreshold', ConfigData.lowerThreshold);
      setFieldValue('upperThresholdBuffer', ConfigData.upperThresholdBuffer);
      setFieldValue('lowerThresholdBuffer', ConfigData.lowerThresholdBuffer);
      setFieldValue('isEmailEnabled', ConfigData.isEmailEnabled);
      setFieldValue('isSMSEnabled', ConfigData.isSMSEnabled);
    } else {
      formik.resetForm();
    }
  };

  useEffect(() => {
    setFieldValue('emailEnabledUserIds', emailEnabledUserIds);
  }, [emailEnabledUserIds]);

  useEffect(() => {
    setFieldValue('smsEnabledUserIds', smsEnabledUserIds);
  }, [smsEnabledUserIds]);

  useEffect(() => {
    if (ConfigData) {
      setEmailEnabledUserIds(ConfigData.emailEnabledUserIds ?? []);
      setSmsEnabledUserIds(ConfigData.smsEnabledUserIds ?? []);
      setFieldValue('upperThreshold', ConfigData.upperThreshold);
      setFieldValue('lowerThreshold', ConfigData.lowerThreshold);
      setFieldValue('upperThresholdBuffer', ConfigData.upperThresholdBuffer);
      setFieldValue('lowerThresholdBuffer', ConfigData.lowerThresholdBuffer);
      setFieldValue('isEmailEnabled', ConfigData.isEmailEnabled);
      setFieldValue('isSMSEnabled', ConfigData.isSMSEnabled);
    }
  }, [ConfigData]);

  return (
    <FormikProvider value={formik}>
      <Form id="refrigerator-config-form" autoComplete={'off'} onSubmit={handleSubmit}>
        <div style={{ justifyContent: 'center', alignItems: 'center', display: 'flex', flexDirection: 'column', gap: 30, marginTop: 20 }}>
          <Card
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              paddingBlock: 20,
              paddingInline: 20,
              gap: 20
            }}
          >
            <Typography variant="h3">Temperature Threshold</Typography>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '50%' }}>
                <Typography variant="h5">Upper Threshold (&deg;F)</Typography>
                <TextField
                  id="upperThreshold"
                  type="number"
                  placeholder={'0'}
                  {...getFieldProps('upperThreshold')}
                  error={Boolean(touched?.upperThreshold && errors?.upperThreshold)}
                  helperText={touched?.upperThreshold && errors?.upperThreshold}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '50%' }}>
                <Typography variant="h5">Lower Threshold (&deg;F)</Typography>
                <TextField
                  id="lowerThreshold"
                  type="number"
                  placeholder={'0'}
                  {...getFieldProps('lowerThreshold')}
                  error={Boolean(touched?.lowerThreshold && errors?.lowerThreshold)}
                  helperText={touched?.lowerThreshold && errors?.lowerThreshold}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
            </div>
          </Card>
          <Card
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              paddingBlock: 20,
              paddingInline: 20,
              gap: 20
            }}
          >
            <Typography variant="h3">Temperature Threshold Buffers</Typography>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '50%' }}>
                <Typography variant="h5">Upper Threshold Buffer (&deg;F)</Typography>
                <TextField
                  id="upperThresholdBuffer"
                  type="number"
                  placeholder={'0'}
                  {...getFieldProps('upperThresholdBuffer')}
                  error={Boolean(touched?.upperThresholdBuffer && errors?.upperThresholdBuffer)}
                  helperText={touched?.upperThresholdBuffer && errors?.upperThresholdBuffer}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '50%' }}>
                <Typography variant="h5">Lower Threshold Buffer (&deg;F)</Typography>
                <TextField
                  id="lowerThresholdBuffer"
                  type="number"
                  placeholder={'0'}
                  {...getFieldProps('lowerThresholdBuffer')}
                  error={Boolean(touched?.lowerThresholdBuffer && errors?.lowerThresholdBuffer)}
                  helperText={touched?.lowerThresholdBuffer && errors?.lowerThresholdBuffer}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
            </div>
          </Card>
          <Card
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              paddingBlock: 20,
              paddingInline: 20,
              gap: 20
            }}
          >
            <Typography variant="h3">Email Notifications</Typography>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Typography variant="h5">Email Addresses</Typography>
              <Autocomplete
                multiple
                id="emailEnabledUserIds"
                options={userDataEmail?.data ? [...userDataEmail.data].sort((a, b) => (a.email || '').localeCompare(b.email || '')) : []}
                getOptionLabel={(user) => user.email}
                value={userDataEmail?.data ? userDataEmail.data.filter((user) => emailEnabledUserIds.includes(user.id ?? '')) : []}
                onChange={handleEmailChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Select email addresses"
                    error={Boolean(touched.emailEnabledUserIds && errors.emailEnabledUserIds)}
                    helperText={touched.emailEnabledUserIds && errors.emailEnabledUserIds}
                    disabled={isCreatePending || isUpdatePending || isLoading}
                  />
                )}
                ChipProps={{
                  sx: {
                    backgroundColor: mode === 'dark' ? '#1e3a8a' : '#dbeafe',
                    color: mode === 'dark' ? '#bfdbfe' : '#1e40af'
                  }
                }}
                loading={userDataEmailLoading || siteDataLoading}
              />
            </div>
          </Card>
          <Card
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              paddingBlock: 20,
              paddingInline: 20,
              gap: 20
            }}
          >
            <Typography variant="h3">SMS Notifications</Typography>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Typography variant="h5">Phone Numbers</Typography>
              <Autocomplete
                multiple
                id="smsEnabledUserIds"
                options={userData?.data || []}
                getOptionLabel={(user) => `${user.firstName} ${user.lastName}`}
                value={userData?.data.filter((user) => smsEnabledUserIds.includes(user.id ?? '')) || []}
                onChange={handlePhoneChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Select phone numbers"
                    error={Boolean(touched.smsEnabledUserIds && errors.smsEnabledUserIds)}
                    helperText={touched.smsEnabledUserIds && errors.smsEnabledUserIds}
                    disabled={isCreatePending || isUpdatePending || isLoading}
                  />
                )}
                ChipProps={{
                  sx: {
                    backgroundColor: mode === 'dark' ? '#064e3b' : '#d1fae5',
                    color: mode === 'dark' ? '#a7f3d0' : '#065f46'
                  }
                }}
                loading={userDataLoading || siteDataLoading}
              />
            </div>
          </Card>
          <Card
            style={{
              width: '60%',
              display: 'flex',
              flexDirection: 'column',
              paddingBlock: 20,
              paddingInline: 20,
              gap: 20
            }}
          >
            <Typography variant="h3">Notification Settings</Typography>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Typography variant="h5">Email Alerts</Typography>
                  <Typography variant="body1">Recieve email notifications when temperature exceeds thresholds</Typography>
                </div>
                <Switch
                  id="isEmailEnabled"
                  {...getFieldProps('isEmailEnabled')}
                  checked={values.isEmailEnabled}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Typography variant="h5">SMS Alerts</Typography>
                  <Typography variant="body1">Recieve SMS notifications when temperature exceeds thresholds</Typography>
                </div>
                <Switch
                  id="isSMSEnabled"
                  {...getFieldProps('isSMSEnabled')}
                  checked={values.isSMSEnabled}
                  disabled={isCreatePending || isUpdatePending || isLoading}
                />
              </div>
            </div>
          </Card>
          <div style={{ width: '100%', display: 'flex', flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
            <Button onClick={handleCancel} variant="contained" color="secondary" disabled={isCreatePending || isUpdatePending || isLoading}>
              Cancel
            </Button>
            <Button
              id="refrigerator-config-form"
              type="submit"
              variant="contained"
              color="primary"
              disabled={isCreatePending || isUpdatePending || isLoading}
              endIcon={isCreatePending || isUpdatePending ? <CircularProgress size={20} /> : null}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Form>
    </FormikProvider>
  );
};

export default ConfigurationForm;
