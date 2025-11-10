'use client';

import SensorCard from './components/SensorCard';

interface Sensor {
  name: string;
  status: string;
  temperature: number;
  updatedAt: string;
  sensorId: string;
  batteryLevel: number;
  humidity?: number;
}

interface SensorListProps {
  selectedSensor: string | null;
  setSelectedSensor: (selectedSensor: string | null) => void;
  sensorList: Sensor[];
  sensorId?: string;
}

const SensorList = ({ selectedSensor, setSelectedSensor, sensorList }: SensorListProps) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        padding: 16,
        gap: 8
      }}
    >
      {sensorList.map((sensor, index) => (
        <SensorCard
          key={index}
          name={sensor.name}
          status={sensor.status}
          temperature={sensor.temperature}
          updatedAt={sensor.updatedAt}
          batteryLevel={sensor.batteryLevel}
          humidity={sensor.humidity}
          isSelected={selectedSensor === sensor.sensorId}
          onClick={() => setSelectedSensor(sensor.sensorId)}
        />
      ))}
    </div>
  );
};

export default SensorList;
