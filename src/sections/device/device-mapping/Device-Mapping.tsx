import {
  Table,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  ListItemText,
  Stack,
  Select,
  Typography,
  MenuItem,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Tooltip,
  useTheme,
  FormHelperText,
  SelectChangeEvent
} from '@mui/material';
import { Fragment, MouseEvent, useState } from 'react';
import { useCreateDeviceMapping, useGetDeviceMappings, useGetDevices } from 'hooks/devices/device';
import { Device, DeviceMappings, DeviceTypes, QueryParams } from 'types/device';
import { DropDownProps } from 'types/common';
import { capitalizeFirstLetter } from 'utils/formatter';
import { ThemeMode } from 'types/config';
import { IconButton } from '@mui/material';
import { Edit } from 'iconsax-react';
import { StyledGridOverlay } from '@components/third-party';
import { CircularProgress } from '@mui/material';
import { isEmpty } from 'lodash';
import { useParams } from 'next/navigation';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

const DeviceMapping = ({ deviceEUI, siteApplicationId }: { deviceEUI: string; siteApplicationId: string }) => {
  const theme = useTheme();
  const mode = theme.palette.mode;
  const param = useParams();
  const { id } = param;
  const { user } = useAuthStore();
  const [open, setOpen] = useState<boolean>(false);
  const [sourceDeviceEUI, setSourceDeviceEUI] = useState<string>();
  const [sourceDeviceType, setSourceDeviceType] = useState<string>();
  const [error, setError] = useState(false);

  const params: QueryParams = {
    pageNumber: 1,
    perPage: 200, //NOTE: this will fetch the device list upto 200 devices per page, reason for adding this is, we have used offset pagination for the get all devices api and dropdown is not supported lazy loading or infinite scolling. In future, please adjust the value based on the requirment
    deviceTypeName: 'SENSOR',
    hostName: Array.isArray(id) ? id[0] : id
  };

  const { isLoading: loadingDevices, data: data } = useGetDevices(params);

  const { isLoading: loadingDeviceMappings, data: deviceMappings } = useGetDeviceMappings(deviceEUI);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const AssignDevice = useCreateDeviceMapping(logActivityChange);

  const getDevices = () => {
    if (data?.data && data?.data?.length > 0) {
      const deviceTypes = data?.data.map((data: Device) => {
        return {
          value: data.deviceEUI,
          label: data.deviceName
        };
      });
      return deviceTypes as DropDownProps[];
    }
    return [];
  };

  const getAssignedDevice = (type: string) => {
    let device;
    if (deviceMappings && deviceMappings.length > 0) {
      device = deviceMappings?.find((item: DeviceMappings) => item.sourceDeviceType === type)?.sourceDeviceName;
    }
    return device ?? '-';
  };

  const handleMapDevice = () => {
    if (isEmpty(sourceDeviceEUI)) {
      setError(true);
      return;
    }

    const payload: DeviceMappings = {
      siteApplicationId: siteApplicationId,
      sourceDeviceEui: sourceDeviceEUI as string,
      targetDeviceEui: deviceEUI,
      sourceDeviceType: sourceDeviceType as string
    };

    AssignDevice.mutateAsync({
      user: { firstName: user?.firstName, lastName: user?.lastName },
      payload,
      description: `Assigned device ${sourceDeviceEUI} to the TSTAT as ${sourceDeviceType}`,
      hostname: id as string
    }).then(() => setOpen(!open));
  };

  if (loadingDeviceMappings) {
    return (
      <Box sx={{ p: 5, height: '30vh' }}>
        <StyledGridOverlay sx={{ height: '30vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <>
      <Stack padding={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Table sx={{ flex: '1 1 auto' }}>
          <TableHead>
            <Fragment>
              <TableRow>
                <Fragment>
                  <TableCell sx={{ flex: 1 }}>Source Device Type</TableCell>
                  <TableCell sx={{ flex: 1 }}>Source Device Name</TableCell>
                  <TableCell sx={{ flex: 1, textAlign: 'center' }}>Actions</TableCell>
                </Fragment>
              </TableRow>
            </Fragment>
          </TableHead>
          <TableBody>
            <Fragment>
              <TableRow>
                <Fragment>
                  <TableCell>Remote</TableCell>
                  <TableCell>{getAssignedDevice(DeviceTypes.REMOTE)}</TableCell>
                  <TableCell>
                    {' '}
                    <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                      <Tooltip
                        componentsProps={{
                          tooltip: {
                            sx: {
                              backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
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
                            setSourceDeviceType(DeviceTypes.REMOTE);
                            setOpen(!open);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </Fragment>
              </TableRow>
              <TableRow>
                <Fragment>
                  <TableCell>Supply</TableCell>
                  <TableCell>{getAssignedDevice(DeviceTypes.DUCT)}</TableCell>
                  <TableCell>
                    {' '}
                    <Stack alignItems="center" direction="row" justifyContent="center" spacing={0}>
                      <Tooltip
                        componentsProps={{
                          tooltip: {
                            sx: {
                              backgroundColor: mode === ThemeMode.DARK ? theme.palette.grey[50] : theme.palette.grey[700],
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
                            setSourceDeviceType(DeviceTypes.DUCT);
                            setOpen(!open);
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </TableCell>
                </Fragment>
              </TableRow>
            </Fragment>
          </TableBody>
        </Table>
        <Dialog open={open} onClose={() => setOpen(!open)}>
          <Box sx={{ p: 1, py: 1.5 }}>
            <DialogTitle>Source Device</DialogTitle>
            <DialogContent>
              {loadingDevices || loadingDeviceMappings ? (
                <Box sx={{ p: 5, height: '95vh' }}>
                  <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
                    <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
                  </StyledGridOverlay>
                </Box>
              ) : (
                <Stack spacing={1}>
                  <Select
                    displayEmpty
                    sx={{ width: '400px' }}
                    id="type"
                    defaultValue={
                      deviceMappings?.find((item: DeviceMappings) => item.sourceDeviceType === sourceDeviceType)?.sourceDeviceEui
                    }
                    onChange={(event: SelectChangeEvent<string>) => {
                      setSourceDeviceEUI(event.target.value);
                    }}
                    MenuProps={{
                      PaperProps: {
                        style: {
                          maxHeight: 250,
                          overflowY: 'auto'
                        }
                      }
                    }}
                    renderValue={(selected) => {
                      if (!selected) {
                        return <Typography color="#9E9E9E">Select device</Typography>;
                      }
                      setSourceDeviceEUI(selected);
                      const selectedType = getDevices().filter((item) => item.value === selected);
                      return <Typography>{selectedType.length > 0 ? capitalizeFirstLetter(selectedType[0].label) : undefined} </Typography>;
                    }}
                  >
                    {getDevices().map((column: DropDownProps) => (
                      <MenuItem key={column.value} value={column.value}>
                        <ListItemText primary={capitalizeFirstLetter(column.label)} />
                      </MenuItem>
                    ))}
                  </Select>
                  {error && (
                    <FormHelperText error sx={{ pl: 1 }}>
                      Please select a device
                    </FormHelperText>
                  )}
                </Stack>
              )}
            </DialogContent>
            <DialogActions>
              <Button color="error" onClick={() => setOpen(!open)}>
                Cancel
              </Button>
              <Button variant="contained" onClick={() => handleMapDevice()}>
                Save
              </Button>
            </DialogActions>
          </Box>
        </Dialog>
      </Stack>
    </>
  );
};

export default DeviceMapping;
