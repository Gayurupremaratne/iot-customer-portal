'use client';

import { Socket } from 'socket.io-client';
import CurrentStatusCard from './components/CurrentStatusCard';
import SensorStatsCard from './components/SensorStatsCard';
import TemperatureTrendGraph from './components/TemperatureTrendGraph';
import ThresholdStatusCard from './components/ThresholdStatusCard';

export interface SensorDetailsProps {
  details: {
    sensorId: string;
    current: number;
    lowest: number;
    highest: number;
    average: number;
    upperLimit: number;
    lowerLimit: number;
    status: string;
    trendData: { time: string; value: number }[];
    socket: Socket;
  } | null;
  socket: Socket | null;
}

const SensorDetails = ({ details, socket }: SensorDetailsProps) => {
  if (!details) {
    return <div style={{ padding: 16 }}>No sensor selected</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', width: '100%', height: 'fit-content', padding: 16, gap: 8 }}>
        <SensorStatsCard
          current={details.current}
          lowest={details.lowest}
          highest={details.highest}
          average={details.average}
          upperLimit={details.upperLimit}
          lowerLimit={details.lowerLimit}
        />
        <ThresholdStatusCard upperLimit={details.upperLimit} lowerLimit={details.lowerLimit} />
        <CurrentStatusCard status={details.status} />
      </div>
      <div style={{ display: 'flex', width: '100%', height: 'fit-content', padding: 16, gap: 8 }}>
        <TemperatureTrendGraph sensorDetails={details} socket={socket} />
      </div>
    </div>
  );
};

export default SensorDetails;
