import { Card, LinearProgress, Stack, styled, Typography, useTheme } from '@mui/material';
import { linearProgressClasses } from '@mui/material/LinearProgress';
import { TimelineStatus, TimelineStatusLabels } from '../constants/ims-constants';

interface ProgressBarCardProps {
  title: keyof typeof TimelineStatus;
  total: number;
  onTarget: number;
  overdue: number;
  progress: number;
  setSelectedStatus: (status: keyof typeof TimelineStatus | null) => void;
  selectedStatus: keyof typeof TimelineStatus | null;
}

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: theme.palette.mode === 'dark' ? '#dc2626' : '#dc2626'
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.mode === 'dark' ? '#0ca470' : '#0ca470'
  },
  height: 15
}));

const ProgressBarCard = ({ title, total, onTarget, overdue, progress, setSelectedStatus, selectedStatus }: ProgressBarCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Card
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 14,
        backgroundColor: mode === 'dark' ? '#1D2630' : '#f8f8f8',
        width: '100%',
        borderRadius: 8,
        border: selectedStatus === title ? `2px solid ${onTarget >= overdue ? '#0ca470' : '#dc2626'}` : 'none'
      }}
      sx={{
        ':hover': {
          transform: 'scale(1.02)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }
      }}
      onClick={() => {
        if (selectedStatus === title) {
          setSelectedStatus(null);
          return;
        }
        setSelectedStatus(title);
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography>{TimelineStatusLabels[title]}</Typography>
        <Typography>{total}</Typography>
      </div>
      {total != 0 ? (
        <StyledLinearProgress variant="determinate" value={progress} />
      ) : (
        <Stack alignItems="center">
          <Typography variant="body2" color="textSecondary">
            No Progress Data
          </Typography>
        </Stack>
      )}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography>{onTarget} On Target</Typography>
        <Typography>{overdue} Overdue</Typography>
      </div>
    </Card>
  );
};

export default ProgressBarCard;
