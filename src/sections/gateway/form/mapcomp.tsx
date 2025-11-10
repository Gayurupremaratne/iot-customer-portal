import React from 'react';
import { Map, Draggable } from 'pigeon-maps';

interface MyMapProps {
  anchor: [number, number];
  setAnchor: (coords: [number, number]) => void;
}

export function MyMap({ anchor, setAnchor }: MyMapProps) {
  return (
    <Map height={300} center={anchor} zoom={11}>
      <Draggable offset={[60, 87]} anchor={anchor} onDragEnd={(pos) => setAnchor(pos as [number, number])}>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512" width={100} height={95}>
          <path
            fill="#ff0000"
            d="M215.7 499.2C267 435 384 279.4 384 192C384 86 298 0 192 0S0 86 0 192c0 87.4 117 243 168.3 307.2c12.3 15.3 35.1 15.3 47.4 0zM192 128a64 64 0 1 1 0 128 64 64 0 1 1 0-128z"
          />
        </svg>
      </Draggable>
    </Map>
  );
}
