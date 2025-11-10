import {
  Button,
  DialogActions,
  Stack,
  Typography,
  List,
  ListItem,
  Divider,
  ListItemText,
  DialogTitle,
  DialogContent,
  Box,
  CircularProgress,
  OutlinedInput
} from '@mui/material';
import { HolidayTemplate } from 'types/holidayTemplate';
import { FormActions } from 'types/common';
import { useEditHolidayTemplate, useGetHolidayTemplateById, useGetUnassociatedSites } from 'hooks/holiday-template/holidayTemplate';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from 'types/query-keys';
import { SearchNormal1 } from 'iconsax-react';

const AssignForm = ({
  holidayTemplate,
  closeModal
}: {
  holidayTemplate?: HolidayTemplate | null;
  action: FormActions;
  closeModal: (value: boolean) => void;
}) => {
  const queryClient = useQueryClient();

  const { data: holidayTemplateData, isFetching, refetch: refetchHolidayTemplate } = useGetHolidayTemplateById(holidayTemplate?.id ?? '');

  const { mutateAsync: editHolidayTemplate, isPending: isEditHolidayTemplateLoading } = useEditHolidayTemplate();
  const {
    data: unassociatedSites,
    isFetching: isGetUnassociatedSitesLoading,
    refetch: refetchGetUnassociatedSites
  } = useGetUnassociatedSites(holidayTemplate?.id ?? '');

  const [loading, setLoading] = useState(false);
  const [availableSitesSearch, setAvailableSitesSearch] = useState('');
  const [assignedSitesSearch, setAssignedSitesSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await refetchHolidayTemplate();
      await refetchGetUnassociatedSites();
    };
    fetchData();
  }, [holidayTemplate]);

  useEffect(() => {
    setLoading(isGetUnassociatedSitesLoading || isEditHolidayTemplateLoading);
  }, [isGetUnassociatedSitesLoading, isEditHolidayTemplateLoading]);

  const handleDone = () => {
    queryClient.invalidateQueries({ queryKey: [QueryKeys.UNASSOCIATED_SITES, QueryKeys.SINGLE_HOLIDAY_TEMPLATE] });
    closeModal(false);
  };

  const handleAssignSite = async (site: string) => {
    try {
      // Add site to assigned sites
      const assignedSites = holidayTemplateData?.DLC3HolidayTemplateSiteAssociation?.map((site) => site.hostName);
      const updatedAssignedSites = [...(assignedSites || []), site];

      const formData: HolidayTemplate = {
        name: holidayTemplateData?.name ?? '',
        organizationId: holidayTemplateData?.organizationId ?? '',
        assignedSites: updatedAssignedSites
      };

      await editHolidayTemplate({ id: holidayTemplate?.id ?? '', payload: formData });
      await refetchGetUnassociatedSites();
      await refetchHolidayTemplate();
    } catch (error) {
      console.error('Error assigning site:', error);
    }
  };

  const handleUnassignSite = async (site: string) => {
    try {
      // Remove site from assigned sites
      const updatedAssignedSites = holidayTemplateData?.DLC3HolidayTemplateSiteAssociation?.filter((item) => item.hostName !== site).map(
        (site) => site.hostName
      );

      const formData: HolidayTemplate = {
        name: holidayTemplateData?.name ?? '',
        organizationId: holidayTemplateData?.organizationId ?? '',
        assignedSites: updatedAssignedSites
      };

      await editHolidayTemplate({ id: holidayTemplate?.id ?? '', payload: formData });

      await refetchGetUnassociatedSites();
      await refetchHolidayTemplate();
    } catch (error) {
      console.error('Error unassigning site:', error);
    }
  };

  const handleAssignAll = async () => {
    try {
      // Get hostNames from all available sites
      const sitesToAssign = unassociatedSites?.data?.map((site) => site.hostName);
      const assignedSites = holidayTemplateData?.DLC3HolidayTemplateSiteAssociation?.map((site) => site.hostName);

      // Combine with existing assigned sites
      const updatedAssignedSites = [...(assignedSites || []), ...(sitesToAssign ?? [])];

      const formData: HolidayTemplate = {
        name: holidayTemplateData?.name ?? '',
        organizationId: holidayTemplateData?.organizationId ?? '',
        assignedSites: updatedAssignedSites
      };

      await editHolidayTemplate({ id: holidayTemplate?.id ?? '', payload: formData });
      await refetchGetUnassociatedSites();
      await refetchHolidayTemplate();
    } catch (error) {
      console.error('Error assigning all sites:', error);
    }
  };

  const handleUnassignAll = async () => {
    try {
      const formData: HolidayTemplate = {
        name: holidayTemplateData?.name ?? '',
        organizationId: holidayTemplateData?.organizationId ?? '',
        assignedSites: []
      };

      await editHolidayTemplate({ id: holidayTemplate?.id ?? '', payload: formData });

      // Move all sites back to available
      await refetchGetUnassociatedSites();
      await refetchHolidayTemplate();
    } catch (error) {
      console.error('Error unassigning all sites:', error);
    }
  };

  // Filter available sites based on search
  const filteredAvailableSites = unassociatedSites?.data?.filter((site) =>
    site.hostName.toLowerCase().includes(availableSitesSearch.toLowerCase())
  );

  // Filter assigned sites based on search
  const filteredAssignedSites = holidayTemplateData?.DLC3HolidayTemplateSiteAssociation?.filter((site) =>
    site.hostName.toLowerCase().includes(assignedSitesSearch.toLowerCase())
  );

  if (isFetching) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <CircularProgress size={20} />
      </Box>
    );
  }

  return (
    <>
      <DialogTitle>{`Assign To - ${holidayTemplateData?.organization?.name} `}</DialogTitle>
      <Divider />
      <DialogContent
        sx={{
          p: 2.5,
          overflow: 'hidden'
        }}
      >
        <Stack direction="column" spacing={3} sx={{ width: '100%' }}>
          <Stack direction="row" spacing={3} justifyContent="space-between" sx={{ height: 'calc(100vh - 300px)', maxHeight: '500px' }}>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', flex: 1 }}>
                <CircularProgress size={20} />
              </Box>
            ) : (
              <>
                <Stack
                  direction="column"
                  sx={{
                    width: '48%',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                >
                  <Box sx={{ p: 2, zIndex: 10 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6">Available Sites</Typography>
                      <Button size="small" variant="outlined" onClick={handleAssignAll} disabled={unassociatedSites?.data.length === 0}>
                        Assign All
                      </Button>
                    </Stack>
                    <Divider sx={{ mt: 1, mb: 0 }} />
                    <OutlinedInput
                      placeholder="Search available sites"
                      id="start-adornment-email"
                      sx={{ width: '100%', marginTop: 1 }}
                      onChange={(e) => setAvailableSitesSearch(e.target.value)}
                      value={availableSitesSearch}
                      startAdornment={<SearchNormal1 size={18} />}
                    />
                  </Box>

                  <List
                    sx={{
                      flex: 1,
                      overflowY: 'auto',
                      overflowX: 'hidden',
                      '&::-webkit-scrollbar': {
                        width: '6px'
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'rgba(0,0,0,0.2)',
                        borderRadius: '3px'
                      }
                    }}
                  >
                    {(filteredAvailableSites?.length ?? 0 > 0) ? (
                      filteredAvailableSites?.map((site, index) => (
                        <ListItem key={index} sx={{ py: 0.5, marginBottom: 1.5 }}>
                          <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                            <ListItemText
                              primary={site.hostName}
                              sx={{
                                flexGrow: 1,
                                '& .MuiTypography-root': {
                                  textOverflow: 'ellipsis',
                                  overflow: 'hidden',
                                  whiteSpace: 'nowrap'
                                }
                              }}
                            />
                            <Button size="small" variant="outlined" onClick={() => handleAssignSite(site.hostName)}>
                              Assign
                            </Button>
                          </Stack>
                        </ListItem>
                      ))
                    ) : (
                      <ListItem>
                        <ListItemText primary={availableSitesSearch ? 'No matching sites found' : 'No available sites'} />
                      </ListItem>
                    )}
                  </List>
                </Stack>

                <Stack
                  direction="column"
                  sx={{
                    width: '48%',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden'
                  }}
                >
                  <Box sx={{ p: 2, zIndex: 10 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="h6">Assigned Sites</Typography>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={handleUnassignAll}
                        disabled={holidayTemplateData?.DLC3HolidayTemplateSiteAssociation?.length === 0}
                      >
                        Unassign All
                      </Button>
                    </Stack>
                    <Divider sx={{ mt: 1, mb: 0 }} />
                    <OutlinedInput
                      placeholder="Search assigned sites"
                      id="start-adornment-email"
                      sx={{ width: '100%', marginTop: 1 }}
                      onChange={(e) => setAssignedSitesSearch(e.target.value)}
                      value={assignedSitesSearch}
                      startAdornment={<SearchNormal1 size={18} />}
                    />
                  </Box>

                  <List
                    sx={{
                      flex: 1,
                      overflowY: 'auto',
                      overflowX: 'hidden',
                      '&::-webkit-scrollbar': {
                        width: '6px'
                      },
                      '&::-webkit-scrollbar-thumb': {
                        backgroundColor: 'rgba(0,0,0,0.2)',
                        borderRadius: '3px'
                      }
                    }}
                  >
                    {(filteredAssignedSites?.length ?? 0) > 0 ? (
                      filteredAssignedSites?.map((site, index) => (
                        <ListItem key={index} sx={{ py: 0.5, marginBottom: 1.5 }}>
                          <Stack direction="row" spacing={2} alignItems="center" sx={{ width: '100%' }}>
                            <ListItemText
                              primary={site.hostName}
                              sx={{
                                flexGrow: 1,
                                '& .MuiTypography-root': {
                                  textOverflow: 'ellipsis',
                                  overflow: 'hidden',
                                  whiteSpace: 'nowrap'
                                }
                              }}
                            />
                            <Button size="small" variant="outlined" color="error" onClick={() => handleUnassignSite(site.hostName)}>
                              Unassign
                            </Button>
                          </Stack>
                        </ListItem>
                      ))
                    ) : (
                      <ListItem>
                        <ListItemText primary={assignedSitesSearch ? 'No matching sites found' : 'No assigned sites'} />
                      </ListItem>
                    )}
                  </List>
                </Stack>
              </>
            )}
          </Stack>
        </Stack>
      </DialogContent>

      <Divider />
      <DialogActions sx={{ p: 2.5 }}>
        <Stack alignItems="center" direction="row" spacing={2}>
          <Button onClick={handleDone} variant="contained">
            Done
          </Button>
        </Stack>
      </DialogActions>
    </>
  );
};

export default AssignForm;
