'use client';

import { StyledGridOverlay } from '@components/third-party';
import Timeline from '@mui/lab/Timeline';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import moment from 'moment';
import React from 'react';
import { SRTimelineItem } from 'types/service-request';
import { capitalizeEachWord, formatDateTime } from 'utils/formatter';
import { getStatusColorString } from 'utils/statusColor';

interface ViewSRTimelineProps {
  timelineData: SRTimelineItem[] | null;
  isLoading: boolean;
}

const ViewSRTimeline: React.FC<ViewSRTimelineProps> = ({ timelineData, isLoading }) => {
  const theme = useTheme();
  if (isLoading) {
    return (
      <Box sx={{ p: 5, height: '95vh' }}>
        <StyledGridOverlay sx={{ height: '85vh' }} alignItems="center" justifyContent="center" spacing={1}>
          <CircularProgress color="secondary" sx={{ alignContent: 'center' }} />
        </StyledGridOverlay>
      </Box>
    );
  }

  return (
    <Stack>
      {timelineData?.length === 0 ? (
        <Box sx={{ p: 5, textAlign: 'center', color: 'gray' }}>No timeline data available.</Box>
      ) : (
        <Stack
          sx={{
            width: '70%',
            mt: 3,
            ml: 0
          }}
        >
          <Timeline
            position="right"
            sx={{
              '& .MuiTimelineItem-root': { minHeight: 100 },
              '& .MuiTimelineOppositeContent-root': {
                mt: 0.2,
                color: '#A0A0A0',
                fontWeight: 'bold',
                fontSize: '0.9rem'
              },
              '& .MuiTimelineDot-root': {
                borderRadius: 1.25,
                boxShadow: 'none',
                margin: 0,
                ml: 1.25,
                mr: 1.25,
                p: 1,
                '& .MuiSvgIcon-root': { fontSize: '1.2rem' }
              },
              '& .MuiTimelineContent-root': {
                borderRadius: 1,
                height: '100%'
              },
              '& .MuiTimelineConnector-root': {
                border: '1px dashed',
                borderColor: 'secondary.light',
                bgcolor: 'transparent'
              }
            }}
          >
            {timelineData?.map((entry) => (
              <React.Fragment key={entry.date}>
                {entry.history.map((event, index) => (
                  <TimelineItem key={index}>
                    <TimelineOppositeContent>
                      <div style={{ display: 'flex', flexDirection: 'row', gap: '1rem', justifyContent: 'flex-end' }}>
                        {index === 0 && (
                          <Typography variant="body1" color="text.primary" textAlign={'right'}>
                            {formatDateTime(entry.date, 'date')}
                          </Typography>
                        )}
                        <Typography variant="body1" color="textSecondary">
                          {moment(event.date).format('h:mm A')}
                        </Typography>
                      </div>
                    </TimelineOppositeContent>
                    <TimelineSeparator>
                      <TimelineDot
                        variant="outlined"
                        sx={{
                          ml: 1,
                          borderColor: getStatusColorString(event.status)
                        }}
                      />
                      <TimelineConnector />
                    </TimelineSeparator>
                    <TimelineContent>
                      <Stack spacing={1} direction={'column'}>
                        <Typography variant="h6">{event.title}</Typography>
                        {event.description && (
                          <Typography color="text.secondary" variant="body1">
                            {event.description} by{' '}
                            <span
                              style={{
                                color: theme.palette.text.primary
                              }}
                            >
                              {capitalizeEachWord(event.createdByName)}
                            </span>
                          </Typography>
                        )}
                      </Stack>
                    </TimelineContent>
                  </TimelineItem>
                ))}
              </React.Fragment>
            ))}
          </Timeline>
        </Stack>
      )}
    </Stack>
  );
};

export default ViewSRTimeline;
