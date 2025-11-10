'use client';

import FormModal from '@components/FormModal';
import { MainCard } from '@components/MainCard';
import { Box, CircularProgress, Grid, IconButton, Paper, Stack, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useGetIncidentById } from 'hooks/incident/incident';
import { Edit } from 'iconsax-react';
import { useParams, useRouter } from 'next/navigation';
import React, { MouseEvent, useState } from 'react';
import ServiceRequestForm from 'sections/service-request/ServiceRequestForm';
import { FormActions } from 'types/common';
import { ThemeMode } from 'types/config';
import { Attachment } from 'types/incident';
import { CommentsSection } from './_components/CommentsSection';
import { IncidentAttachments } from './_components/IncidentAttachments';
import { IncidentHeader } from './_components/IncidentHeader';
import ServiceRequestButton from './_components/ServiceRequestButton';
import { PRIORITIES, PriorityOption } from './constants/priorities';
import CreateIncidentForm from './create-incident-form';
import ViewIncidentTimeline from './view-incident-timeline';
import { formatDateTime } from 'utils/formatter';
import { useAuthStore } from 'store/auth';

const SingleIncident = () => {
  const router = useRouter();
  const params = useParams();
  const theme = useTheme();
  const { user } = useAuthStore.getState();
  const inId = params.incidentId as string;
  const [serviceRequestModal, setServiceRequestModal] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState('details');
  const [editIncidentModal, setEditIncidentModal] = useState<boolean>(false);

  const { data: incidentResponse, isLoading, refetch: refetchIncident } = useGetIncidentById(inId);

  const incident = incidentResponse?.data?.data;

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 'calc(100vh - 200px)' }}>
        <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
      </Box>
    );
  }

  if (!incident) {
    return <Typography>Incident not found</Typography>;
  }

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue);
  };

  const getPriorityDetails = (priorityValue: string): PriorityOption => {
    const priority = PRIORITIES.find((p) => p.value === priorityValue);
    return (
      priority || {
        value: priorityValue,
        label: 'Unknown Priority',
        color: 'default',
        description: 'Unknown'
      }
    );
  };

  const handleDownload = async (attachment: Attachment) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${attachment.resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = attachment.resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleServiceRequestNavigation = (serviceRequestId: string) => {
    router.push(`/${params.id}/service-request/${serviceRequestId}`);
  };

  return (
    <>
      <IncidentHeader
        title={incident.title}
        incidentId={incident.incidentId}
        inId={inId}
        unit={incident.unitNumber}
        siteId={incident.siteId}
        priority={getPriorityDetails(incident.priority)}
        serviceObject={{
          name: incident.hostName
        }}
        status={incident.status}
        units={incident.units}
      />

      <MainCard
        border={true}
        content={false}
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="incident tabs">
            <Tab label="Details" value="details" />
            <Tab label="Timeline" value="timeline" />
          </Tabs>
        </Box>

        <Paper
          elevation={0}
          sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: { xs: 'calc(100vh - 32px)', sm: 'calc(90vh - 48px)' },
            overflow: 'auto',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none',
            '-ms-overflow-style': 'none'
          }}
        >
          {activeTab === 'details' && (
            <Box sx={{ bgcolor: 'background.paper' }}>
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={3}>
                  <Box
                    sx={{
                      p: 2,
                      bgcolor: theme.palette.mode === 'dark' ? '#131920' : 'grey.50',
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Tooltip
                        componentsProps={{
                          tooltip: {
                            sx: {
                              backgroundColor: theme.palette.mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                              opacity: 0.9
                            }
                          }
                        }}
                        title="Edit"
                      >
                        <IconButton
                          color="primary"
                          onClick={(e: MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            setEditIncidentModal(true);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <Grid container spacing={3}>
                      {/* First Row - 3 columns of 4 units each */}
                      <Grid item xs={12} sm={3}>
                        <Stack spacing={0.5}>
                          <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                            Alert Type
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 400 }}>
                            {incident.alertType}
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid item xs={12} sm={3}>
                        <Stack spacing={0.5}>
                          <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                            Issue Type
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 400 }}>
                            {incident.issueType}
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid item xs={12} sm={3}>
                        <Stack spacing={0.5}>
                          <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                            Created By
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 400 }}>
                            {incident.createdBy?.fullName || 'Unknown'}
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid
                        item
                        xs={12}
                        sm={3}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}
                      >
                        <Stack spacing={0.5}>
                          <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                            Created On
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 400 }}>
                            {formatDateTime(incident.createdAt, 'datetime')}
                          </Typography>
                        </Stack>
                      </Grid>

                      {/* Second Row - 2 columns of 6 units each + button */}
                      <Grid item xs={12} sm={4}>
                        <Stack spacing={0.5}>
                          <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                            Assigned to
                          </Typography>
                          <Typography variant="subtitle1" sx={{ fontWeight: 400 }}>
                            {incident.assignedTo?.fullName || 'Unassigned'}
                          </Typography>
                        </Stack>
                      </Grid>

                      <Grid item xs={12} sm={4}></Grid>

                      <Grid
                        item
                        xs={12}
                        sm={4}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}
                      >
                        {user?.organization?.masterOrganization && (
                          <ServiceRequestButton
                            serviceRequestId={incident.serviceRequestId}
                            status={incident.status as string}
                            incidentId={incident?.id}
                            incidentHostName={incident?.hostName}
                            defaultUnitId={incident.units}
                            onNavigate={handleServiceRequestNavigation}
                          />
                        )}
                      </Grid>
                    </Grid>
                  </Box>

                  <Box>
                    <Paper elevation={0}>
                      <Typography
                        variant="body1"
                        sx={{
                          color: 'text.primary',
                          whiteSpace: 'pre-line',
                          fontFamily: 'inherit'
                        }}
                      >
                        {incident.description}
                      </Typography>
                    </Paper>
                  </Box>

                  {incident?.resources && (
                    <Box>
                      <IncidentAttachments attachments={incident?.resources} onDownload={handleDownload} />
                    </Box>
                  )}
                </Stack>
              </Box>
            </Box>
          )}

          {activeTab === 'timeline' && (
            <Box sx={{ p: { xs: 2, sm: 3 } }}>
              <ViewIncidentTimeline incidentId={incident.id} />
            </Box>
          )}
          <Box sx={{ bgcolor: 'transparent' }}>
            <CommentsSection inId={inId} />
          </Box>
        </Paper>
      </MainCard>

      <FormModal loading={false} modalToggler={setServiceRequestModal} open={serviceRequestModal} closeOnBackDropClick={false}>
        <ServiceRequestForm
          action={FormActions.ADD}
          closeModal={() => setServiceRequestModal(false)}
          incidentId={incident.id}
          defaultUnitId={incident.unitNumber}
        />
      </FormModal>
      <FormModal loading={false} modalToggler={setEditIncidentModal} open={editIncidentModal} closeOnBackDropClick={false}>
        <CreateIncidentForm
          action={FormActions.EDIT}
          closeModal={() => {
            setEditIncidentModal(false);
            refetchIncident();
          }}
          alertId={incident.id}
        />
      </FormModal>
    </>
  );
};

export default SingleIncident;
