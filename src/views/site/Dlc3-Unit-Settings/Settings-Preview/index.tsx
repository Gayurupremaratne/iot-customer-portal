import React from 'react';
import { Box, Grid, TextField, Typography, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

const SettingsPreview = ({ changes }: any) => {
  // Group changes by form and subform
  const groupedChanges = {};
  changes.forEach((change: any) => {
    // @ts-expect-error: Ignoring until types been added.
    if (!groupedChanges[change.form]) {
      // @ts-expect-error: Ignoring until types been added.
      groupedChanges[change.form] = {
        direct: [],
        subforms: {}
      };
    }

    if (change.subform) {
      // @ts-expect-error: Ignoring until types been added.
      if (!groupedChanges[change.form].subforms[change.subform]) {
        // @ts-expect-error: Ignoring until types been added.
        groupedChanges[change.form].subforms[change.subform] = [];
      }
      // @ts-expect-error: Ignoring until types been added.
      groupedChanges[change.form].subforms[change.subform].push(change);
    } else {
      // @ts-expect-error: Ignoring until types been added.
      groupedChanges[change.form].direct.push(change);
    }
  });

  // Helper function to gather all day changes for a particular day
  const getDayChanges = (changes: any) => {
    const dayData = {
      start_time: { oldValue: '', newValue: '' },
      end_time: { oldValue: '', newValue: '' },
      schedule: { oldSchedule: [], newSchedule: [] }
    };

    changes.forEach((change: any) => {
      if (change.field === 'start_time') {
        dayData.start_time = {
          oldValue: change.oldValue,
          newValue: change.newValue
        };
      } else if (change.field === 'end_time') {
        dayData.end_time = {
          oldValue: change.oldValue,
          newValue: change.newValue
        };
      } else if (change.field === 'schedule' && change.isSchedule) {
        dayData.schedule = {
          oldSchedule: change.oldSchedule || [],
          newSchedule: change.newSchedule || []
        };
      }
    });

    return dayData;
  };
  // @ts-expect-error: Ignoring until types been added.
  const renderDayComparison = (dayName, changes) => {
    const dayData = getDayChanges(changes);

    return (
      <Box sx={{ mt: 3, mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          {dayName}
        </Typography>

        <Grid container spacing={3}>
          {/* Previous day column */}
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                Previous {dayName}
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Start Time
                </Typography>
                <Typography variant="body1">{dayData.start_time.oldValue || 'N/A'}</Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  End Time
                </Typography>
                <Typography variant="body1">{dayData.end_time.oldValue || 'N/A'}</Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 1 }}>
                Schedules
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>Temperature</TableCell>
                      <TableCell>Start Time</TableCell>
                      <TableCell>End Time</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dayData.schedule.oldSchedule && dayData.schedule.oldSchedule.length > 0 ? (
                      dayData.schedule.oldSchedule.map((item: any) => (
                        <TableRow key={item.uuid}>
                          <TableCell>{item.description}</TableCell>
                          <TableCell>{item.temp}°</TableCell>
                          <TableCell>{item.start_time}</TableCell>
                          <TableCell>{item.end_time}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          No schedules
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>

          {/* Current day column */}
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%', bgcolor: 'rgba(144, 202, 249, 0.08)' }}>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
                Current {dayName}
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  Start Time
                </Typography>
                <Typography variant="body1" color={dayData.start_time.oldValue !== dayData.start_time.newValue ? 'primary' : 'inherit'}>
                  {dayData.start_time.newValue || 'N/A'}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary">
                  End Time
                </Typography>
                <Typography variant="body1" color={dayData.end_time.oldValue !== dayData.end_time.newValue ? 'primary' : 'inherit'}>
                  {dayData.end_time.newValue || 'N/A'}
                </Typography>
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 3, mb: 1 }}>
                Schedules
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ mb: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>Temperature</TableCell>
                      <TableCell>Start Time</TableCell>
                      <TableCell>End Time</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dayData.schedule.newSchedule && dayData.schedule.newSchedule.length > 0 ? (
                      dayData.schedule.newSchedule.map((item: any) => (
                        <TableRow key={item.uuid}>
                          <TableCell>{item.description}</TableCell>
                          <TableCell>{item.temp}°</TableCell>
                          <TableCell>{item.start_time}</TableCell>
                          <TableCell>{item.end_time}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={4} align="center">
                          No schedules
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  };

  return (
    <Grid container spacing={3}>
      {Object.keys(groupedChanges).map((formName) => {
        // @ts-expect-error: Ignoring until types been added.
        const formGroup = groupedChanges[formName];

        return (
          <Grid item xs={12} key={formName}>
            <Paper sx={{ p: 3, mb: 2 }}>
              <TextField value={formName} fullWidth sx={{ mb: 2 }} InputProps={{ readOnly: true }} />

              {/* Direct changes */}
              {formGroup.direct.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  {formGroup.direct.map((change: any, index: number) => (
                    <Box key={index} display="flex" alignItems="center" sx={{ mb: 2 }}>
                      <TextField value={change.label} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                      <Typography sx={{ mx: 1 }}>-</Typography>
                      <TextField value={change.oldValue} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                      <Typography sx={{ mx: 1 }}>→</Typography>
                      <TextField value={change.newValue} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                    </Box>
                  ))}
                </Box>
              )}

              {/* Subforms */}
              {Object.keys(formGroup.subforms).map((subformName) => {
                // Special handling for occupancy settings days
                if (formName === 'Occupancy Settings') {
                  return <Box key={subformName}>{renderDayComparison(subformName, formGroup.subforms[subformName])}</Box>;
                }

                // Standard subform display for other forms
                return (
                  <Box key={subformName} sx={{ mt: 2, mb: 3 }}>
                    <TextField value={subformName} fullWidth variant="outlined" sx={{ mb: 2 }} InputProps={{ readOnly: true }} />

                    {formGroup.subforms[subformName].map((change: any, index: number) => (
                      <Box key={index} display="flex" alignItems="center" sx={{ mb: 2 }}>
                        <TextField value={change.label} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                        <Typography sx={{ mx: 1 }}>-</Typography>
                        <TextField value={change.oldValue} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                        <Typography sx={{ mx: 1 }}>→</Typography>
                        <TextField value={change.newValue} sx={{ flex: 1 }} InputProps={{ readOnly: true }} />
                      </Box>
                    ))}
                  </Box>
                );
              })}
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default SettingsPreview;
