import { Stack, Typography, useTheme } from '@mui/material';
import ProgressBarCard from './ProgressBarCard';
import { TimelineStatus } from '../constants/ims-constants';
import { CMMSTimelineResponse } from 'types/cmms-analytics';

interface IncidentTimelineProps {
  setSelectedStatus: (status: keyof typeof TimelineStatus | null) => void;
  selectedStatus: keyof typeof TimelineStatus | null;
  response: CMMSTimelineResponse | undefined;
}

const SRTimeline = ({ setSelectedStatus, selectedStatus, response }: IncidentTimelineProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const getTotal = ({ on_target, overdue }: { on_target: number; overdue: number }) => {
    return on_target + overdue;
  };

  const getProgress = (data: { on_target: number; overdue: number }) => {
    const total = getTotal(data);
    if (total === 0) {
      return 0;
    }
    return (data.on_target / total) * 100;
  };

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 16,
        borderRadius: 8,
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        boxShadow: mode === 'light' ? '0 0 2px' : 'none'
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5">Service Request Timeline</Typography>
        <div style={{ display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <div style={{ width: 16, height: 16, backgroundColor: '#0ca470', borderRadius: '50%' }} />
          <Typography variant="h6">On Target</Typography>
          <div style={{ width: 16, height: 16, backgroundColor: '#dc2626', borderRadius: '50%' }} />
          <Typography variant="h6">Overdue</Typography>
        </div>
      </div>
      {response ? (
        <div
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            padding: 16
          }}
        >
          <ProgressBarCard
            title={TimelineStatus.OPEN}
            total={getTotal(response.open)}
            onTarget={response.open.on_target}
            overdue={response.open.overdue}
            progress={getProgress(response.open)}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
          <ProgressBarCard
            title={TimelineStatus.ASSIGNED}
            total={getTotal(response.assigned)}
            onTarget={response.assigned.on_target}
            overdue={response.assigned.overdue}
            progress={getProgress(response.assigned)}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
          <ProgressBarCard
            title={TimelineStatus.IN_PROGRESS}
            total={getTotal(response.in_progress)}
            onTarget={response.in_progress.on_target}
            overdue={response.in_progress.overdue}
            progress={getProgress(response.in_progress)}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
          <ProgressBarCard
            title={TimelineStatus.UNDER_REVIEW}
            total={getTotal(response.under_review)}
            onTarget={response.under_review.on_target}
            overdue={response.under_review.overdue}
            progress={getProgress(response.under_review)}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
          />
        </div>
      ) : (
        <Stack alignItems="center">
          <Typography variant="body2" color="textSecondary">
            No Timeline Data
          </Typography>
        </Stack>
      )}
    </div>
  );
};

export default SRTimeline;
