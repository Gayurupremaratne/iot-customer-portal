import { Card, Typography, useTheme } from '@mui/material';

interface SensorStatsCardProps {
  current: number;
  lowest: number;
  highest: number;
  average: number;
  upperLimit: number;
  lowerLimit: number;
}

const SensorStatsCard = ({ current, lowest, highest, average, upperLimit, lowerLimit }: SensorStatsCardProps) => {
  const theme = useTheme();
  const mode = theme.palette.mode;

  const getTemperatureColor = (temp: number) => {
    if (temp < upperLimit && temp > lowerLimit) {
      return mode === 'dark' ? '#60a5fa' : '#2563eb';
    } else if (temp >= upperLimit) {
      return mode === 'dark' ? '#f87171' : '#dc2626';
    }
    return mode === 'dark' ? '#93c5fd' : '#1e40af';
  };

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
          Current Temperature
        </Typography>
        <Typography variant="h3" color={getTemperatureColor(current)}>
          {current}&deg;F
        </Typography>
      </div>
      {/** Lowest Temperature */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
        <Typography variant="h5" color={'#6b7280'}>
          Lowest Temperature
        </Typography>
        <Typography variant="h4" color={getTemperatureColor(lowest)}>
          {lowest}&deg;F
        </Typography>
      </div>
      {/** Highest Temperature */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
        <Typography variant="h5" color={'#6b7280'}>
          Highest Temperature
        </Typography>
        <Typography variant="h4" color={getTemperatureColor(highest)}>
          {highest}&deg;F
        </Typography>
      </div>
      {/** Average Temperature */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
        <Typography variant="h5" color={'#6b7280'}>
          Average Temperature
        </Typography>
        <Typography variant="h4">{average}&deg;F</Typography>
      </div>
    </Card>
  );
};

export default SensorStatsCard;
