import React from 'react';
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
import { useGetIncidentHistory } from 'hooks/incident/incident';
import _ from 'lodash';
import { IncidentHistoryStatus, STATUS_CONFIG } from './constants/status';

interface TimelineEvent {
  status: string;
  title: string;
  description: string;
  createdByName: string;
  date: string;
  currentState: string;
}

interface TimelineData {
  date: string;
  history: TimelineEvent[];
}

interface ViewIncidentTimelineProps {
  incidentId: string;
}

const ViewIncidentTimeline: React.FC<ViewIncidentTimelineProps> = ({ incidentId }) => {
  const theme = useTheme();
  const { data, isLoading } = useGetIncidentHistory(incidentId);

  if (isLoading) {
    return (
      <Box sx={{ p: 5, height: '95vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (!data?.data || data.data.length === 0) {
    return <Box sx={{ p: 5, textAlign: 'center', color: 'gray' }}>No timeline data available.</Box>;
  }

  const sortedData = _.orderBy(data.data, [(item) => new Date(item.date)], ['desc']);

  const processedData = sortedData.map((entry) => ({
    ...entry,
    history: _.orderBy(entry.history, [(item) => new Date(item.date)], ['desc'])
  }));

  const getTimeLineContext = (title: string, currentState: string) => {
    switch (title) {
      case IncidentHistoryStatus.STATUS_UPDATE:
        return (
          <Typography variant="h6">
            {title} - <span style={{ fontWeight: 'bold' }}>{STATUS_CONFIG[currentState].label}</span>
          </Typography>
        );
      default:
        return <Typography variant="h6">{title}</Typography>;
    }
  };

  return (
    <Stack>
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
              p: 1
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
          {processedData.map((entry: TimelineData) => (
            <React.Fragment key={entry.date}>
              {entry.history.map((event: TimelineEvent, index: number) => (
                <TimelineItem key={`${entry.date}-${index}`}>
                  <TimelineOppositeContent>
                    <div style={{ display: 'flex', flexDirection: 'row', gap: '1rem', justifyContent: 'flex-end' }}>
                      {index === 0 && (
                        <Typography variant="body1" color="text.primary" textAlign="right">
                          {moment(entry.date).format('MM-DD-YYYY')}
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
                        borderColor: theme.palette.primary.main
                      }}
                    />
                    <TimelineConnector />
                  </TimelineSeparator>
                  <TimelineContent>
                    <Stack spacing={1}>
                      {getTimeLineContext(event.title, event.currentState)}
                      <Typography color="text.secondary" variant="body1">
                        {event.description} <span style={{ color: theme.palette.text.primary }}>{event.createdByName}</span>
                      </Typography>
                    </Stack>
                  </TimelineContent>
                </TimelineItem>
              ))}
            </React.Fragment>
          ))}
        </Timeline>
      </Stack>
    </Stack>
  );
};

export default ViewIncidentTimeline;
