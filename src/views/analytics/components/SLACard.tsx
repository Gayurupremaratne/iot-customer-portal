import { Card, Chip, LinearProgress, Stack, styled, Typography, useTheme } from '@mui/material';
import { linearProgressClasses } from '@mui/material/LinearProgress';

interface SLACardProps {
  title: string;
  total: number;
  withinSLA: number;
  overdue: number;
  progress: number;
}

const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  [`&.${linearProgressClasses.root}`]: {
    backgroundColor: theme.palette.mode === 'dark' ? '#dc2626' : '#dc2626'
  },
  [`& .${linearProgressClasses.bar}`]: {
    backgroundColor: theme.palette.mode === 'dark' ? '#0ca470' : '#0ca470'
  },
  height: 8
}));

const SLACard = ({ title, total, withinSLA, overdue, progress }: SLACardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Card
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        paddingLeft: 14,
        paddingRight: 14,
        paddingTop: 8,
        paddingBottom: 8,
        backgroundColor: mode === 'dark' ? '#1D2630' : '#f8f8f8',
        width: '100%',
        height: '23vh',
        borderRadius: 8
      }}
      sx={{
        ':hover': {
          transform: 'scale(1.02)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 30
        }}
      >
        <Typography variant="h5">{title}</Typography>
        <Chip label={total} size="small" sx={{ my: 1, backgroundColor: '#e0e0e0', color: '#1D2630' }} />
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
      <Stack spacing={0.5} alignItems="center">
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={15}>
          <Typography variant="body2" color={theme.palette.mode === 'dark' ? '#0ca470' : '#0ca470'}>
            {withinSLA} Within SLA
          </Typography>
          <Typography variant="body2" color={theme.palette.mode === 'dark' ? '#dc2626' : '#dc2626'}>
            {overdue} Overdue
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
};

export default SLACard;
