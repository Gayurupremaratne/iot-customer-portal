import { Grid, Stack, Typography, useTheme } from '@mui/material';
// import ProgressBarCard from './ProgressBarCard';
// import { IMSTimelineStatus } from '../constants/ims-constants';
import { IMSResolutionResponse } from 'types/ims-analytics';
import SLACard from './SLACard';
import { CMMSResolutionResponse } from 'types/cmms-analytics';

interface ResolutionProps {
  response: IMSResolutionResponse | CMMSResolutionResponse | undefined;
}

const ResolutionStage = ({ response }: ResolutionProps) => {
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
        <Typography variant="h5">Resolution Stages</Typography>
        <div style={{ display: 'flex', flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <div style={{ width: 16, height: 16, backgroundColor: '#0ca470', borderRadius: '50%' }} />
          <Typography variant="h6">Meeting SLA</Typography>
          <div style={{ width: 16, height: 16, backgroundColor: '#dc2626', borderRadius: '50%' }} />
          <Typography variant="h6">Exceeding SLA</Typography>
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
          <Grid spacing={2} sx={{ width: '100%', height: '100%', borderRadius: 2 }}>
            {/* <Grid item xs={3}> */}
            <Grid container spacing={2} sx={{ width: '100%', height: '100%', borderRadius: 2 }}>
              {Object.entries(response).map(([title, values]) => (
                <Grid item xs={12} sm={6} md={6} lg={6} key={title}>
                  <SLACard
                    title={title.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    withinSLA={values.on_target}
                    overdue={values.overdue}
                    total={values.on_target + values.overdue}
                    progress={getProgress({ on_target: values.on_target, overdue: values.overdue })}
                  />
                </Grid>
              ))}
            </Grid>
            {/* </Grid> */}
          </Grid>

          <p>Total Cases: {Object.entries(response).reduce((acc, [, values]) => acc + (values.on_target + values.overdue), 0)}</p>
        </div>
      ) : (
        <Stack alignItems="center">
          <Typography variant="body2" color="textSecondary">
            No Resolution Data
          </Typography>
        </Stack>
      )}
    </div>
  );
};

export default ResolutionStage;
