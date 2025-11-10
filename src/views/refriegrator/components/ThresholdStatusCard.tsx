import { Card, Typography, useTheme } from '@mui/material';

interface ThresholdStatusCardProps {
  upperLimit: number;
  lowerLimit: number;
}

const ThresholdStatusCard = ({ upperLimit, lowerLimit }: ThresholdStatusCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: 'column',
        padding: 4,
        gap: 4,
        backgroundColor: mode === 'dark' ? '#1D2630' : 'white',
        width: {
          xs: '100%',
          md: '33%'
        }
      }}
    >
      <Typography variant="h3">Sensor Statistics</Typography>
      {/** Current Temperature */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
        <Typography variant="h5" color={'#6b7280'}>
          Upper Threshold
        </Typography>
        <Typography variant="h4" color={mode === 'dark' ? '#f87171' : '#dc2626'}>
          {upperLimit}&deg;F
        </Typography>
      </div>
      {/** Lowest Temperature */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
        <Typography variant="h5" color={'#6b7280'}>
          Lower Threshold
        </Typography>
        <Typography variant="h4" color={mode === 'dark' ? '#60a5fa' : '#2563eb'}>
          {lowerLimit}&deg;F
        </Typography>
      </div>
    </Card>
  );
};

export default ThresholdStatusCard;
