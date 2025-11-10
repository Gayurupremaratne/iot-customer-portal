'use client';

import React, { SyntheticEvent, useEffect, useState, MouseEvent, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
// THIRD - PARTY
import { MainCard } from '@components/MainCard';
import CustomCan from '@components/casl/CustomCan';
import { Subjects, Actions } from 'types/user-permissions';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  Grid,
  IconButton,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  Tab,
  TableContainer,
  Tabs,
  Tooltip,
  Typography,
  useTheme
} from '@mui/material';
import moment from 'moment';
import { ArrowCircleLeft2, ArrowLeft2, ArrowRight2, CloseSquare, Edit } from 'iconsax-react';
import { StyledGridOverlay } from '@components/third-party';
import {
  useGetServiceRequestByID,
  useOverrideSRStatus,
  useTimelineDataByID,
  useUpdateReadState,
  useUpdateSRStatus
} from 'hooks/service-request/service-request';
import {
  NOTIFICATION_TYPES,
  NotificationReadState,
  ServiceRequest,
  SR_STATUS,
  SRTimelineItem,
  UpdateSRStatus
} from 'types/service-request';
import { useParams, useRouter } from 'next/navigation';
import { getStatusColorString, getStatusTextColorString } from 'utils/statusColor';
import AlertStatusChange from '@components/AlertStatusChangeModal';
import { useAuthStore } from 'store/auth';
import ViewSRTimeline from './sr-timeline-view';
import { IncidentAttachments } from 'views/incident/_components/IncidentAttachments';
import { Attachment } from 'types/incident';
import ViewSRChat from './sr-chat-view';
import { capitalizeEachWord, capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import { ThemeMode } from 'types/config';
import FormModal from '@components/FormModal';
import CompleteSRForm from 'sections/service-request/CompletedForm';
import Image from 'next/image';
import AddTechnicianForm from 'sections/service-request/AddTechnicianForm';
import ServiceRequestForm from 'sections/service-request/ServiceRequestForm';
import { FormActions } from 'types/common';

const ViewSingleSR = () => {
  const searchParams = useSearchParams();
  const tab = searchParams.get('tab');
  const updateSR = useUpdateSRStatus();
  const OverrideSRStatus = useOverrideSRStatus();
  const updateReadStatus = useUpdateReadState();
  const router = useRouter();
  const [value, setValue] = useState<string>(tab || 'detail-view');
  const [serviceRequest, setServiceRequest] = useState<ServiceRequest>();
  const [timelineData, setTimelineData] = useState<SRTimelineItem[]>([]);
  const [open, setOpen] = useState<boolean>(false);
  const [openOverride, setOpenOverride] = useState<boolean>(false);
  const [isChanging, setIsChanging] = useState<boolean>(false);
  const [technicianModal, setTechnicianModal] = useState<boolean>(false);
  const [completeModal, setCompleteModal] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [serviceRequestModal, setServiceRequestModal] = useState<boolean>(false);
  const [selectedStatus, setSelectedStatus] = useState<string>(serviceRequest?.status ?? '');
  const [changedStatus, setChangedStatus] = useState<string>('');
  const [override, setOverride] = useState<boolean>(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const params = useParams();
  const { user } = useAuthStore.getState();
  const { sr } = params;
  const theme = useTheme();
  const mode = theme.palette.mode;

  const { data: srData, isRefetching: isSRDataLoading, refetch: refetchSR } = useGetServiceRequestByID(sr as string);
  const { data: timeline, isRefetching: isTimelineDataLoading, refetch: refetchTimeline } = useTimelineDataByID(sr as string);

  const statusOptions: any[] = [
    { value: 'CREATED', label: 'CREATED' },
    { value: 'ASSIGNED', label: 'ASSIGNED' },
    { value: 'ACKNOWLEDGED', label: 'ACKNOWLEDGED' },
    { value: 'REJECTED', label: 'REJECTED' },
    { value: 'CHECKED_IN', label: 'CHECKED_IN' },
    { value: 'RESOLVED', label: 'RESOLVED' },
    { value: 'VERIFICATION_PENDING', label: 'VERIFICATION_PENDING' },
    { value: 'VERIFIED', label: 'VERIFIED' },
    { value: 'CHECKED_OUT', label: 'CHECKED_OUT' },
    { value: 'COMPLETED', label: 'COMPLETED' }
  ];

  const statusTransitions: Record<string, string[]> = {
    CREATED: ['ACKNOWLEDGED'],
    ASSIGNED: ['ACKNOWLEDGED', 'REJECTED'],
    REJECTED: ['ASSIGNED'],
    ACKNOWLEDGED: ['CHECKED_IN'],
    CHECKED_IN: ['RESOLVED'],
    RESOLVED: ['VERIFICATION_PENDING'],
    VERIFICATION_PENDING: ['VERIFIED'],
    VERIFIED: ['CHECKED_OUT'],
    CHECKED_OUT: ['COMPLETED'],
    COMPLETED: []
  };

  const filteredStatusOptions = statusOptions.filter((option) => statusTransitions[selectedStatus as string]?.includes(option.value));

  useEffect(() => {
    if (srData && srData !== serviceRequest) {
      setServiceRequest(srData);
      setSelectedStatus(srData.status);
      handleNotificationRead(srData.id);
    }
  }, [srData, serviceRequest]);

  useEffect(() => {
    if (timeline && Array.isArray(timeline)) {
      setTimelineData(timeline);
    } else {
      setTimelineData([]);
    }
  }, [timeline]);

  useEffect(() => {
    if (value === 'timeline') {
      refetchTimeline();
    }
  }, [value, refetchTimeline]);

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.delete('tab');
  };

  const handlePagination = (newSRId: string | undefined) => {
    router.push(`/core-westborough2/service-request/${newSRId}`);
    refetchSR();
    refetchTimeline();
  };

  const handleClose = () => {
    setOpen(!open);
  };

  const handleOverrideClose = () => {
    setOpenOverride(!openOverride);
  };

  const checkIfImage = (resourceType: string) => {
    const imageTypes = /^image\//;
    if (imageTypes.test(resourceType)) {
      return true;
    }
    return false;
  };

  const handlePreviewImage = (resourceLink: string) => {
    const imageUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${resourceLink}`;
    setPreviewImage(imageUrl);
    setIsModalOpen(true);
  };

  const loaderProp = ({ src }: { src: string }): string => {
    return src;
  };

  const handleNotificationRead = async (srId: string) => {
    try {
      const readState: NotificationReadState = {
        serviceRequestId: srId || '',
        notificationType: NOTIFICATION_TYPES.DETAILS_CHANGE
      };
      updateReadStatus.mutateAsync(readState);
    } catch (error) {
      console.error('Error update read state:', error);
    }
  };

  const handleStatusChange = async (id: string | undefined, status: string) => {
    if (!id) {
      console.error('Cannot Change Status: ID is undefined');
      return;
    }

    setIsChanging(true);

    const payload: UpdateSRStatus = {
      status: status,
      updatedBy: user?.id,
      updatedByName: user?.firstName + ' ' + user?.lastName
    };

    try {
      await updateSR.mutateAsync({ id, payload });
      refetchSR();
      refetchTimeline();
      setOpen(false);
    } catch (error) {
      console.error('Error updating status:', error);
    } finally {
      setIsChanging(false);
    }
  };

  const handleStatusOverrideChange = async (id: string | undefined, status: string) => {
    if (!id) {
      console.error('Cannot Change Status Override: ID is undefined');
      return;
    }
    setIsChanging(true);
    const payload: UpdateSRStatus = {
      status: status,
      updatedBy: user?.id,
      updatedByName: user?.firstName + ' ' + user?.lastName
    };

    try {
      await OverrideSRStatus.mutateAsync({ id, payload });
      refetchSR();
      refetchTimeline();
      setOpen(false);
    } catch (error) {
      console.error('Error overriding status:', error);
    } finally {
      setOverride(false);
      setIsChanging(false);
    }
  };

  const handleStatusOverride = useCallback(
    (event: SelectChangeEvent<string>) => {
      const newStatus = event.target.value;
      if (!newStatus) {
        return;
      }
      setOverride(true);
      handleOverrideClose();
      setChangedStatus(newStatus);
    },
    [handleOverrideClose]
  );

  const handleDownload = (attachment: Attachment) => {
    const fullUrl = `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${attachment.resourceLink}`;
    const link = document.createElement('a');
    link.href = fullUrl;
    link.download = attachment.resourceLink;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setPreviewImage(null);
  };

  if (isSRDataLoading || serviceRequest == null) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <CustomCan a={Subjects.SERVICE_REQUEST} I={Actions.read} isForbidden={true}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          padding: 2
        }}
      >
        <Grid
          container
          spacing={4.5}
          sx={{
            width: '100%'
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#fff',
              pl: 8,
              pb: 4,
              borderRadius: 2,
              width: '100%'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
              <Tooltip title="Back" arrow>
                <ArrowCircleLeft2
                  onClick={() => {
                    router.push(`/${serviceRequest.hostName}/service-request/`);
                  }}
                  style={{ cursor: 'pointer' }}
                  color={mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700]}
                />
              </Tooltip>
              <Typography variant="h4" fontWeight="bold" color={mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700]}>
                {serviceRequest?.srId} | {serviceRequest?.title}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                p: 1,
                mr: 5,
                gap: 1
              }}
            >
              <IconButton
                style={{
                  padding: '4px 8px',
                  border: '1px solid #666',
                  borderRadius: '8px',
                  color: '#fff',
                  backgroundColor: serviceRequest?.meta.prev ? theme.palette.secondary[500] : ''
                }}
                disabled={serviceRequest?.meta.current === 1}
                onClick={() => handlePagination(serviceRequest?.meta.prev)}
              >
                <ArrowLeft2 color={theme.palette.secondary.light} />
              </IconButton>
              <Typography
                variant="body2"
                style={{
                  padding: '4px 12px',
                  borderRadius: '8px'
                }}
                color={theme.palette.secondary.dark}
              >
                {serviceRequest?.meta.current} of {serviceRequest?.meta.total}
              </Typography>
              <IconButton
                style={{
                  padding: '4px 8px',
                  borderRadius: '8px',
                  border: '1px solid #666',
                  color: '#fff',
                  backgroundColor: serviceRequest?.meta.next ? theme.palette.secondary[500] : ''
                }}
                onClick={() => handlePagination(serviceRequest?.meta.next)}
                disabled={serviceRequest?.meta.current === serviceRequest?.meta.total}
              >
                <ArrowRight2 color={theme.palette.secondary.light} />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ width: '100%' }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: 1,
                borderColor: 'divider',
                px: 3
              }}
            >
              <Tabs value={value} onChange={handleChange} aria-label="basic tabs example" sx={{ '& .MuiTab-root': { mb: 0.5 } }}>
                <Tab label="Details" value="detail-view" />
                <Tab label="Activities" value="timeline" />
                <Tab label="Chat" value="chat" />
              </Tabs>

              {user?.role?.name !== 'engineering-assistant' && user?.role?.name !== 'technician' && (
                <Stack sx={{ mr: 2 }}>
                  {serviceRequest?.status == SR_STATUS.RESOLVED && (
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        handleStatusChange(serviceRequest.id, SR_STATUS.VERIFICATION_PENDING);
                      }}
                      disabled={isChanging}
                    >
                      Start Verification
                    </Button>
                  )}
                  {serviceRequest?.status == SR_STATUS.VERIFICATION_PENDING && (
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        handleClose();
                        setChangedStatus(SR_STATUS.VERIFIED);
                      }}
                      disabled={isChanging}
                    >
                      Mark as Verified
                    </Button>
                  )}
                  {serviceRequest?.status == SR_STATUS.CHECKED_OUT && (
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        setCompleteModal(true);
                      }}
                    >
                      Mark as Completed
                    </Button>
                  )}
                </Stack>
              )}
            </Box>
          </Box>

          <TableContainer>
            <MainCard sx={{ display: 'flex', flexDirection: 'column', margin: 3, minHeight: '75vh' }}>
              {value == 'detail-view' && (
                <Stack style={{ marginBottom: '1rem' }}>
                  <Box
                    sx={{
                      backgroundColor: mode === ThemeMode.DARK ? theme.palette.secondary.lighter : theme.palette.secondary[200],
                      borderRadius: 1,
                      p: 3,
                      color: '#fff'
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        width: '100%',
                        justifyContent: 'flex-end'
                      }}
                    >
                      <Tooltip
                        componentsProps={{
                          tooltip: {
                            sx: {
                              backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                              opacity: 0.9
                            }
                          }
                        }}
                        title="Edit Service Request"
                      >
                        <IconButton
                          color="primary"
                          onClick={(e: MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            setServiceRequestModal(true);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    {/* Header Section */}
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                      {user?.role?.name !== 'engineering-assistant' && user?.role?.name !== 'technician' ? (
                        <Select
                          value={selectedStatus}
                          onChange={handleStatusOverride}
                          disabled={isChanging || !filteredStatusOptions.length}
                          sx={{
                            width: '205px',
                            height: '47px',
                            '& .MuiOutlinedInput-input': {
                              color: getStatusColorString(selectedStatus)
                            },
                            '& .MuiOutlinedInput-root': {
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: getStatusColorString(selectedStatus)
                              }
                            },
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: getStatusColorString(selectedStatus)
                            }
                          }}
                          renderValue={() =>
                            isChanging ? (
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <CircularProgress color="secondary" size={20} />
                                <Typography sx={{ fontWeight: 600, color: 'gray' }}>Loading...</Typography>
                              </Box>
                            ) : (
                              <Typography sx={{ color: getStatusColorString(selectedStatus), fontWeight: 600 }}>
                                {selectedStatus}
                              </Typography>
                            )
                          }
                          MenuProps={{
                            PaperProps: {
                              sx: {
                                mt: 1,
                                boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.15)',
                                '& .MuiMenuItem-root': {
                                  padding: '8px 16px',
                                  bgcolor: 'background.paper'
                                }
                              }
                            }
                          }}
                        >
                          {filteredStatusOptions.map(({ value, label }) => (
                            <MenuItem key={value} value={value}>
                              <ListItemText primary={label} />
                            </MenuItem>
                          ))}
                        </Select>
                      ) : (
                        <Chip
                          label={serviceRequest?.status}
                          sx={{
                            backgroundColor: getStatusColorString(serviceRequest?.status),
                            color: getStatusTextColorString(serviceRequest?.status)
                          }}
                        />
                      )}
                      <Typography variant="body2" color="text.secondary">
                        Created on {formatDateTime(serviceRequest?.createdAt, 'datetime')}
                      </Typography>
                    </Stack>

                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={4} sx={{ mb: 2 }}>
                      {/* Left Section: Host Name, Location, and Asset IDs */}
                      <Stack spacing={1}>
                        <Box>
                          <Typography variant="h6" fontWeight="bold" color={theme.palette.secondary.darker}>
                            {capitalizeFirstLetter(serviceRequest?.hostName) || '-'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {serviceRequest?.location || '-'}
                          </Typography>
                        </Box>
                        {serviceRequest?.units && serviceRequest?.units.length > 0 && (
                          <Stack direction="row" spacing={1}>
                            {serviceRequest?.units && serviceRequest.units.length > 0 ? (
                              serviceRequest.units.map((unitNumber: number) => (
                                <Chip
                                  key={unitNumber}
                                  color="warning"
                                  variant="outlined"
                                  label={`Unit ${unitNumber}`}
                                  sx={{
                                    textAlign: 'center'
                                  }}
                                />
                              ))
                            ) : (
                              <Chip
                                color="warning"
                                variant="outlined"
                                label="No units assigned"
                                sx={{
                                  textAlign: 'center'
                                }}
                              />
                            )}
                          </Stack>
                        )}
                      </Stack>

                      {/* Right Section: Agent, Dispatch, Technician */}
                      <Stack spacing={0.5}>
                        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary" sx={{ width: 100 }}>
                            Agent :
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" textAlign="left" color={theme.palette.secondary.darker}>
                            {capitalizeEachWord(serviceRequest?.createdByName) || '-'}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <Typography variant="body2" color="text.secondary" sx={{ width: 100 }}>
                            Responsible Users :
                          </Typography>
                          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                            {serviceRequest?.responsibleUsers && serviceRequest.responsibleUsers.length > 0 ? (
                              serviceRequest.responsibleUsers.map((user, index) => (
                                <Typography
                                  key={user.id}
                                  variant="body1"
                                  fontWeight="bold"
                                  textAlign="left"
                                  color={theme.palette.secondary.darker}
                                  sx={{ mb: index < (serviceRequest.responsibleUsers?.length || 0) - 1 ? 0.5 : 0 }}
                                >
                                  {capitalizeEachWord(user.name)} - {user.email}
                                </Typography>
                              ))
                            ) : (
                              <Typography variant="body1" fontWeight="bold" textAlign="left" color={theme.palette.secondary.darker}>
                                -
                              </Typography>
                            )}
                          </Box>
                        </Box>

                        {/* <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary" sx={{ width: 100 }}>
                            Technician :
                          </Typography>
                          {serviceRequest.technicianName && user?.role?.name === 'engineering-assistant' ? (
                            serviceRequest.status == SR_STATUS.CREATED || serviceRequest.status == SR_STATUS.REJECTED ? (
                              <Stack
                                direction="row"
                                spacing={1}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between' // Optional if you want maximum space between items
                                }}
                              >
                                <Typography variant="subtitle1">{capitalizeEachWord(serviceRequest.technicianName)}</Typography>
                                <Tooltip
                                  componentsProps={{
                                    tooltip: {
                                      sx: {
                                        backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
                                        opacity: 0.9
                                      }
                                    }
                                  }}
                                  title="Change Technician"
                                >
                                  <IconButton
                                    color="primary"
                                    onClick={(e: MouseEvent<HTMLButtonElement>) => {
                                      e.stopPropagation();
                                      setTechnicianModal(true);
                                    }}
                                  >
                                    <UserEdit />
                                  </IconButton>
                                </Tooltip>
                              </Stack>
                            ) : (
                              <Typography variant="subtitle1">{capitalizeEachWord(serviceRequest.technicianName)}</Typography>
                            )
                          ) : serviceRequest.technicianName && user?.role?.name !== 'engineering-assistant' ? (
                            <Typography variant="subtitle1">{capitalizeEachWord(serviceRequest.technicianName)}</Typography>
                          ) : user?.role?.name !== 'engineering-assistant' ? (
                            <Typography variant="subtitle1">-</Typography>
                          ) : serviceRequest.status == SR_STATUS.CREATED || serviceRequest.status == SR_STATUS.REJECTED ? (
                            <Button
                              color="primary"
                              onClick={(e: MouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                setTechnicianModal(true);
                              }}
                              size="medium"
                              startIcon={<UserAdd />}
                              variant="contained"
                            >
                              Assign
                            </Button>
                          ) : (
                            <Typography variant="subtitle1">-</Typography>
                          )}
                        </Box> */}

                        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', mt: 3 }}>
                          <Typography variant="body2" color="text.secondary" sx={{ width: 100 }}>
                            Cost Estimation :
                          </Typography>
                          <Typography variant="body1" fontWeight="bold" textAlign="left" color={theme.palette.secondary.darker}>
                            {serviceRequest?.costEstimate ? `$${serviceRequest.costEstimate.toLocaleString()}` : '-'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Stack>

                    <Box
                      sx={{
                        mt: 2,
                        p: 2,
                        backgroundColor: mode === ThemeMode.DARK ? theme.palette.secondary[200] : theme.palette.secondary[400],
                        borderRadius: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 2
                      }}
                    >
                      {/* Visiting Date & Time */}
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Typography variant="body2" color="text.secondary">
                          Visiting Date & Time
                        </Typography>
                        <Typography variant="body1" fontWeight="bold">
                          {serviceRequest?.arrivalTime ? moment(serviceRequest?.arrivalTime).format('MMM DD, hh:mm A') : '-'}
                        </Typography>
                      </Box>

                      {serviceRequest?.status == SR_STATUS.COMPLETED && (
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Technician Resolution
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {serviceRequest?.resolvedTime && serviceRequest?.checkedInTime
                              ? (() => {
                                  const resolved = moment(serviceRequest?.resolvedTime);
                                  const checkedIn = moment(serviceRequest?.checkedInTime);
                                  const duration = moment.duration(resolved.diff(checkedIn));

                                  const hours = Math.floor(duration.asHours());
                                  const minutes = duration.minutes();

                                  return `${hours} hours ${minutes} minutes`;
                                })()
                              : '-'}
                          </Typography>
                        </Box>
                      )}

                      {serviceRequest?.status == SR_STATUS.COMPLETED && (
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            Full Resolution
                          </Typography>
                          <Typography variant="body1" fontWeight="bold">
                            {serviceRequest?.checkedOutTime && serviceRequest?.createdAt
                              ? (() => {
                                  const ended = moment(serviceRequest?.checkedOutTime);
                                  const started = moment(serviceRequest?.createdAt);
                                  const duration = moment.duration(ended.diff(started));

                                  const hours = Math.floor(duration.asHours());
                                  const minutes = duration.minutes();

                                  return `${hours} hours ${minutes} minutes`;
                                })()
                              : '-'}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    {serviceRequest?.status == SR_STATUS.COMPLETED && <p>{serviceRequest?.finalMessage}</p>}
                  </Box>
                  <Stack sx={{ padding: 2 }}>
                    <p>{serviceRequest?.description}</p>
                    <Divider />
                    {serviceRequest?.resources && serviceRequest?.resources?.length > 0 && (
                      <Box sx={{ pt: 2 }}>
                        {/* Non-image attachments in new row */}
                        <Grid container spacing={2} sx={{ mt: 2 }}>
                          {serviceRequest.resources
                            .filter((resource) => !checkIfImage(resource.resourceType))
                            .map((resource, index) => (
                              <Grid item xs={12} key={index}>
                                <IncidentAttachments attachments={[resource]} onDownload={handleDownload} />
                              </Grid>
                            ))}
                        </Grid>
                        {/* Images Grid */}
                        <Grid container spacing={2} mt={2}>
                          {serviceRequest.resources
                            .filter((resource) => checkIfImage(resource.resourceType))
                            .map((resource, index) => (
                              <Grid item xs={12} sm={6} md={4} key={index}>
                                <Image
                                  src={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}/${resource.resourceLink}`}
                                  alt={resource.resourceLink}
                                  onClick={() => handlePreviewImage(resource.resourceLink)}
                                  loader={loaderProp}
                                  width={0}
                                  height={0}
                                  sizes="100vw"
                                  style={{
                                    width: '100%',
                                    height: 'auto',
                                    objectFit: 'cover',
                                    borderRadius: '8px'
                                  }}
                                />
                              </Grid>
                            ))}
                        </Grid>
                      </Box>
                    )}
                  </Stack>
                </Stack>
              )}
              {value == 'timeline' && <ViewSRTimeline timelineData={timelineData} isLoading={isTimelineDataLoading} />}
              {value == 'chat' && <ViewSRChat serviceRequest={serviceRequest} />}
            </MainCard>
          </TableContainer>
        </Grid>
      </Box>
      <AlertStatusChange
        buttonFunction={() => {
          if (override) {
            handleStatusOverrideChange(serviceRequest?.id, changedStatus);
          } else {
            handleStatusChange(serviceRequest?.id, changedStatus);
          }
        }}
        handleClose={override ? handleOverrideClose : handleClose}
        headerText={`Are you sure you want to ${
          override ? 'override' : 'mark'
        } this service request status as ${capitalizeFirstLetter(changedStatus)}?`}
        open={override ? openOverride : open}
        subText={'Once changed, please note that this action cannot be reverted.'}
        primaryBtnText={`Mark as ${capitalizeFirstLetter(changedStatus)}`}
      />
      <FormModal loading={false} modalToggler={setTechnicianModal} open={technicianModal} closeOnBackDropClick={false}>
        <AddTechnicianForm
          closeModal={(value) => {
            setTechnicianModal(value);
            refetchSR();
          }}
          serviceRequest={serviceRequest}
        />
      </FormModal>
      <FormModal loading={false} modalToggler={setCompleteModal} open={completeModal} closeOnBackDropClick={false}>
        <CompleteSRForm
          serviceRequest={serviceRequest}
          closeModal={(value: any) => {
            setCompleteModal(value);
          }}
        />
      </FormModal>
      <FormModal loading={false} modalToggler={setServiceRequestModal} open={serviceRequestModal} closeOnBackDropClick={false}>
        <ServiceRequestForm
          action={FormActions.EDIT}
          serviceRequest={serviceRequest}
          closeModal={(value: any) => {
            setServiceRequestModal(value);
            refetchSR();
          }}
        />
      </FormModal>
      <Dialog open={isModalOpen} onClose={closeModal} maxWidth="md" fullWidth>
        <DialogContent style={{ position: 'relative', textAlign: 'center' }}>
          <IconButton onClick={closeModal} style={{ position: 'absolute', top: '10px', right: '10px' }} aria-label="close">
            <CloseSquare />
          </IconButton>
          {previewImage && (
            <Image
              src={previewImage}
              alt="Preview"
              width={800}
              height={600}
              style={{ maxWidth: '100%', height: 'auto' }}
              loader={loaderProp}
            />
          )}
        </DialogContent>
      </Dialog>
    </CustomCan>
  );
};

export default ViewSingleSR;
