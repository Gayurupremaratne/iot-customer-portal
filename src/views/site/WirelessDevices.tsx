import React, { useState, useEffect, useRef } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  ListItemText,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  SelectChangeEvent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import { useGetFilteredDevices } from 'hooks/devices/device';
import { QueryParams } from 'types/device';
import { TablePagination } from '@components/third-party';
import { useBulkUpsertOccData, useGetOccDataByEui, useSetReportingIntervals } from 'hooks/lorawan/lorawan';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { timeIntervals } from 'types/wireless-settings';
import { Form, Formik } from 'formik';
import { OccScheduleData, OccupiedHours } from 'types/occ-control';
import { occScheduleValidationSchema } from 'sections/device/occ-control/validation';
import { cronToTime } from 'sections/device/occ-control/OccControl';
import { TemperatureModes } from 'types/device-control';
import { DEVICE_TYPE, DropDownProps } from 'types/common';
import { useGetSiteByHostName } from 'hooks/site/site';
import { useAuthStore } from 'store/auth';
import { useCreateActivityLog } from 'hooks/user-activity-report/user-activity-report';
import { UserActivityLogPayload } from 'types/unit-activity-report';

interface Device {
  deviceId?: string;
  deviceEUI: string;
  deviceName?: string;
  deviceTypeName?: string;
  siteApplicationId?: string;
  deviceProfileId?: string;
  unitNumber?: number;
}

interface TableComponentProps {
  data: Device[];
  selectedDevices: Set<string>;
  onSelect: (deviceId: string) => void;
  isLoading: boolean;
}

const TableComponent: React.FC<TableComponentProps> = ({ data, selectedDevices, onSelect, isLoading }) => {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Select</TableCell>
          <TableCell>Device Name</TableCell>
          <TableCell>Device Type</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {isLoading ? (
          <TableRow>
            <TableCell colSpan={3} align="center">
              <CircularProgress />
            </TableCell>
          </TableRow>
        ) : data.length > 0 ? (
          data.map((device) => (
            <TableRow key={device.deviceId}>
              <TableCell>
                <Checkbox checked={selectedDevices.has(device?.deviceId ?? '')} onChange={() => onSelect(device?.deviceId ?? '')} />
              </TableCell>
              <TableCell>{device?.deviceName}</TableCell>
              <TableCell>{device?.deviceTypeName}</TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={3} align="center">
              <Typography>No devices found.</Typography>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
};

const LorawanDevices: React.FC<{ id: string | string[] }> = ({ id }) => {
  const { user } = useAuthStore();

  const { data: siteData } = useGetSiteByHostName(id as string);

  // const { mutate: manualOverride } = useManualOverride();

  // reporting interval
  const [interval, setIntervalValue] = useState<number>(0);

  // manual override
  // const [isOverrideEnabled, setIsOverrideEnabled] = useState<boolean>(false);

  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<Set<string>>(new Set());
  const [allSelectedDevices, setAllSelectedDevices] = useState<{ [key: string]: Device }>({});
  const [selectedTstats, setSelectedTstats] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [perPage, setPerPage] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);

  //occupancy data
  const [selectedEUI, setSelectedEUI] = useState<string>('');
  const [patchObj, setPatchObj] = useState<OccScheduleData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const previousOccPayloadRef = useRef<any | null>(null);

  const logActivityMutation = useCreateActivityLog();

  const logActivityChange = (log: UserActivityLogPayload) => {
    logActivityMutation.mutateAsync(log);
  };

  const { mutate: setIntervals } = useSetReportingIntervals(logActivityChange);
  const { mutate: bulkUpsertOccData } = useBulkUpsertOccData(logActivityChange);

  const deviceParams: QueryParams = {
    pageNumber: currentPage,
    perPage: perPage,
    hostName: Array.isArray(id) ? id[0] : id
  };

  const tstatDeviceParams: QueryParams = {
    pageNumber: 1,
    perPage: 30,
    deviceTypeName: DEVICE_TYPE.TSTAT,
    hostName: Array.isArray(id) ? id[0] : id
  };

  const { isLoading, isFetching, data, refetch } = useGetFilteredDevices({
    ...deviceParams,
    queryKey: ['getDevices', deviceParams]
  });

  const {
    isLoading: tstatDevicesLoading,
    isFetching: tstatDevicesFetching,
    data: tstatDevicesData
  } = useGetFilteredDevices({
    ...tstatDeviceParams,
    queryKey: ['getTstatDevices', tstatDeviceParams]
  });

  const { data: occData } = useGetOccDataByEui(selectedEUI);

  useEffect(() => {
    if (data?.data) {
      setDevices(data.data);
      setTotalItems(data.meta.total);
    }
  }, [data]);

  useEffect(() => {
    if (selectedTstats.length === 1) {
      const selectedTstatData = selectedTstats[0];
      const deviceEUI = selectedTstatData?.deviceEUI;

      if (deviceEUI && selectedTstatData.deviceTypeName == DEVICE_TYPE.TSTAT) {
        setSelectedEUI(deviceEUI);
      }
    } else {
      setSelectedEUI('');
      setPatchObj(null);
    }
  }, [selectedTstats]);

  useEffect(() => {
    if (occData?.data) {
      setPatchObj(occData.data);
    } else {
      setPatchObj(null);
    }
  }, [occData]);

  useEffect(() => {
    refetch();
  }, [currentPage, perPage, refetch]);

  const handleSelect = (deviceId: string) => {
    const device = devices.find((d) => d.deviceId === deviceId);

    setSelectedDevices((prev) => {
      const newSelection = new Set(prev);
      if (newSelection.has(deviceId)) {
        newSelection.delete(deviceId);
        setAllSelectedDevices((prevAll) => {
          const updated = { ...prevAll };
          delete updated[deviceId];
          return updated;
        });
      } else {
        newSelection.add(deviceId);
        setAllSelectedDevices((prevAll) => ({
          ...prevAll,
          [deviceId]: device!
        }));
      }
      return newSelection;
    });
  };

  useEffect(() => {
    if (selectedDevices.size === 1) {
      const singleId = Array.from(selectedDevices)[0];
      const device = allSelectedDevices[singleId];

      if (device) {
        setSelectedEUI(device.deviceEUI);
      }
    } else {
      setSelectedEUI('');
      setPatchObj(null);
    }
  }, [selectedDevices, allSelectedDevices]);

  const handleIntervalChange = (event: SelectChangeEvent<any>) => {
    setIntervalValue(Number(event.target.value));
  };

  const handleSetInterval = () => {
    const payloadArray = Object.values(allSelectedDevices).map((device) => ({
      devEui: device.deviceEUI,
      applicationId: device.siteApplicationId,
      deviceProfileId: device.deviceProfileId,
      interval: interval,
      unitNumber: device.unitNumber
    }));

    if (user) {
      setIntervals({ user, payload: payloadArray, description: `Set reporting interval to ${interval} minutes` });
    }
  };

  const days: Record<any, number> = {
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
    sunday: 7
  };

  function timeToCron(time: string, day: keyof OccupiedHours): string {
    const [hour, minute] = time.split(':');
    const dayOfWeek = days[day];
    return `${minute} ${hour} * * ${dayOfWeek}`;
  }

  const initialValues: OccScheduleData = {
    tstatEUI: null,
    hostname: null,
    siteId: null,
    timeZone: '',
    schedule: {
      monday: {
        startAt: '00 07 * * 1',
        endAt: '00 17 * * 1',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      tuesday: {
        startAt: '00 07 * * 2',
        endAt: '00 17 * * 2',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      wednesday: {
        startAt: '00 07 * * 3',
        endAt: '00 17 * * 3',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      thursday: {
        startAt: '00 07 * * 4',
        endAt: '00 17 * * 4',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      friday: {
        startAt: '00 07 * * 5',
        endAt: '00 17 * * 5',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      saturday: {
        startAt: '00 07 * * 6',
        endAt: '00 17 * * 6',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      },
      sunday: {
        startAt: '00 07 * * 0',
        endAt: '00 17 * * 0',
        occTemp: 70,
        unOccTemp: 75,
        occMode: 'auto',
        unOccMode: 'auto'
      }
    }
  };

  const daysOfWeek: Array<keyof OccupiedHours> = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const getTemperatureModeOptions = () => {
    return Object.entries(TemperatureModes).map(([label, value]) => ({
      label: label,
      value: value
    })) as DropDownProps[];
  };

  const handleSave = async (values: OccScheduleData) => {
    setIsSubmitting(true);

    try {
      const payloadArray = selectedTstats.map((device) => ({
        hostname: Array.isArray(id) ? id[0] : (id as string),
        schedule: values.schedule,
        tstatEUI: device.deviceEUI,
        siteId: siteData?.id,
        timeZone: siteData?.serverTimezone ?? ''
      }));

      const previous = previousOccPayloadRef.current;
      previousOccPayloadRef.current = payloadArray;

      if (user) {
        bulkUpsertOccData({ user, payload: payloadArray, previous });
      }
    } catch (error) {
      console.error('Error while saving:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const textFieldSx = {
    width: 105,
    '& .MuiFormHelperText-root': {
      whiteSpace: 'normal',
      wordWrap: 'break-word',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  };

  const selectSx = {
    width: 105,
    maxWidth: 105
  };

  const mappedInitialValues: OccScheduleData = patchObj
    ? {
        ...patchObj,
        schedule: {
          ...initialValues.schedule,
          ...patchObj.schedule
        }
      }
    : initialValues;

  return (
    <>
      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Reporting Intervals</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box sx={{ mb: 2 }}>
            <FormControl fullWidth>
              <Select value={interval} onChange={handleIntervalChange} displayEmpty>
                <MenuItem value={0}>
                  <em>Select Time Interval</em>
                </MenuItem>
                {timeIntervals.map((item) => (
                  <MenuItem key={item.value} value={item.value}>
                    {item.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Box sx={{ maxHeight: '400px', overflowY: 'auto' }}>
              <TableComponent
                data={devices}
                selectedDevices={selectedDevices}
                onSelect={handleSelect}
                isLoading={isLoading || isFetching}
              />
            </Box>

            <TablePagination
              gotoPage={(pageIndex) => setCurrentPage(pageIndex + 1)}
              pageIndex={currentPage - 1}
              pageSize={perPage}
              rows={totalItems}
              setPageSize={(size) => setPerPage(size)}
              totalItems={totalItems}
            />
          </Box>

          <Box display="flex" justifyContent="center" mt={2}>
            <Button
              variant="contained"
              size="small"
              type="submit"
              sx={{ width: 150 }}
              onClick={handleSetInterval}
              disabled={Object.keys(allSelectedDevices).length === 0 || !interval}
            >
              Update
            </Button>
          </Box>
        </AccordionDetails>
      </Accordion>

      <Accordion defaultExpanded>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Typography variant="subtitle1">Occupancy Control</Typography>
        </AccordionSummary>
        <AccordionDetails>
          <Box>
            <Autocomplete
              multiple
              fullWidth
              id="tstat-autocomplete"
              options={tstatDevicesData?.data || []}
              loading={tstatDevicesLoading || tstatDevicesFetching}
              getOptionLabel={(option) => option.deviceName || 'Unknown'}
              isOptionEqualToValue={(option, value) => option.deviceId === value.deviceId}
              value={selectedTstats}
              onChange={(event, newValue) => {
                setSelectedTstats(newValue);
              }}
              renderOption={(props, option) => {
                const isSelected = selectedTstats.some((device) => device.deviceId === option.deviceId);
                return (
                  <li {...props} key={option.deviceId}>
                    <Checkbox style={{ marginRight: 8 }} checked={isSelected} />
                    {option.deviceName} / {option.unitNumber}
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select TSTAT Devices"
                  placeholder="Search TSTAT devices"
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {tstatDevicesLoading || tstatDevicesFetching ? <CircularProgress color="inherit" size={20} /> : null}
                        {params.InputProps.endAdornment}
                      </>
                    )
                  }}
                />
              )}
            />
          </Box>

          {/* <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Checkbox checked={isOverrideEnabled} onChange={(e) => setIsOverrideEnabled(e.target.checked)} />
            <Typography variant="body1">Lock Manual Override</Typography>
          </Box> */}
          <Box sx={{ mb: 2 }}>
            <Formik
              enableReinitialize
              initialValues={mappedInitialValues}
              validationSchema={occScheduleValidationSchema}
              onSubmit={handleSave}
              validateOnBlur={true}
              validateOnChange={true}
            >
              {({ errors, values, setFieldValue }) => {
                return (
                  <Form>
                    <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell />
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                {day.charAt(0).toUpperCase() + day.slice(1)}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {/* Start Time */}
                          <TableRow>
                            <TableCell align="center">Start</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <TextField
                                  type="time"
                                  value={cronToTime(values.schedule?.[day]?.startAt || '')}
                                  onChange={(e) => {
                                    const time = e.target.value;
                                    setFieldValue(`schedule.${day}.startAt`, timeToCron(time, day));
                                  }}
                                  variant="outlined"
                                  sx={textFieldSx}
                                  size="small"
                                  error={Boolean(errors.schedule?.[day]?.startAt)}
                                  helperText={errors.schedule?.[day]?.startAt}
                                />
                              </TableCell>
                            ))}
                          </TableRow>

                          {/* End Time */}
                          <TableRow>
                            <TableCell align="center">End</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <TextField
                                  type="time"
                                  value={cronToTime(values.schedule?.[day]?.endAt || '')}
                                  onChange={(e) => {
                                    const time = e.target.value;
                                    setFieldValue(`schedule.${day}.endAt`, timeToCron(time, day));
                                  }}
                                  variant="outlined"
                                  sx={textFieldSx}
                                  size="small"
                                  error={Boolean(errors.schedule?.[day]?.endAt)}
                                  helperText={errors.schedule?.[day]?.endAt}
                                />
                              </TableCell>
                            ))}
                          </TableRow>

                          {/* Occupied Temp */}
                          <TableRow>
                            <TableCell align="center">Occ Temp</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <TextField
                                  type="number"
                                  value={values.schedule?.[day]?.occTemp?.toString() || ''}
                                  onChange={(e) => setFieldValue(`schedule.${day}.occTemp`, Number(e.target.value))}
                                  variant="outlined"
                                  size="small"
                                  inputProps={{ style: { textAlign: 'center' } }}
                                  sx={textFieldSx}
                                  error={Boolean(errors.schedule?.[day]?.occTemp)}
                                  helperText={errors.schedule?.[day]?.occTemp}
                                />
                              </TableCell>
                            ))}
                          </TableRow>

                          {/* Unoccupied Temp */}
                          <TableRow>
                            <TableCell align="center">unOcc Temp</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <TextField
                                  type="number"
                                  value={values.schedule?.[day]?.unOccTemp?.toString() || ''}
                                  onChange={(e) => setFieldValue(`schedule.${day}.unOccTemp`, Number(e.target.value))}
                                  variant="outlined"
                                  size="small"
                                  inputProps={{ style: { textAlign: 'center' } }}
                                  sx={textFieldSx}
                                  error={Boolean(errors.schedule?.[day]?.unOccTemp)}
                                  helperText={errors.schedule?.[day]?.unOccTemp}
                                />
                              </TableCell>
                            ))}
                          </TableRow>

                          {/* Occupied Mode */}
                          <TableRow>
                            <TableCell align="center">Occ Mode</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <Select
                                  displayEmpty
                                  value={values.schedule?.[day]?.occMode || ''}
                                  input={<OutlinedInput />}
                                  sx={selectSx}
                                  onChange={(event: SelectChangeEvent<string>) => {
                                    setFieldValue(`schedule.${day}.occMode`, event.target.value);
                                  }}
                                  renderValue={(selected) => {
                                    if (!selected) {
                                      return <Typography>Select mode</Typography>;
                                    }
                                    const selectedOption = getTemperatureModeOptions().find((option) => option.value === selected);
                                    return selectedOption ? selectedOption.label : 'Unknown mode';
                                  }}
                                >
                                  {getTemperatureModeOptions().map((option: DropDownProps) => (
                                    <MenuItem key={option.value} value={option.value}>
                                      <ListItemText primary={option.label} />
                                    </MenuItem>
                                  ))}
                                </Select>
                              </TableCell>
                            ))}
                          </TableRow>

                          {/* Unoccupied Mode */}
                          <TableRow>
                            <TableCell align="center">unOcc Mode</TableCell>
                            {daysOfWeek.map((day) => (
                              <TableCell key={day} align="center">
                                <Select
                                  displayEmpty
                                  value={values.schedule?.[day]?.unOccMode || ''}
                                  input={<OutlinedInput />}
                                  sx={selectSx}
                                  onChange={(event: SelectChangeEvent<string>) => {
                                    setFieldValue(`schedule.${day}.unOccMode`, event.target.value);
                                  }}
                                  renderValue={(selected) => {
                                    if (!selected) {
                                      return <Typography>Select mode</Typography>;
                                    }
                                    const selectedOption = getTemperatureModeOptions().find((option) => option.value === selected);
                                    return selectedOption ? selectedOption.label : 'Unknown mode';
                                  }}
                                >
                                  {getTemperatureModeOptions().map((option: DropDownProps) => (
                                    <MenuItem key={option.value} value={option.value}>
                                      <ListItemText primary={option.label} />
                                    </MenuItem>
                                  ))}
                                </Select>
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>

                    <Box display="flex" justifyContent="center" mt={2}>
                      <Button
                        variant="contained"
                        size="small"
                        type="submit"
                        sx={{ width: 150 }}
                        disabled={isSubmitting || selectedTstats.length === 0}
                      >
                        {isSubmitting ? 'Saving...' : 'Save'}
                      </Button>
                    </Box>
                  </Form>
                );
              }}
            </Formik>
          </Box>
        </AccordionDetails>
      </Accordion>
    </>
  );
};

export default LorawanDevices;
