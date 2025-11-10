'use client';

import { Card, Typography } from '@mui/material';
import { useTableFilters } from 'hooks/useTableFilters';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color?: string; // base color to tint background
  onClick?: () => void;
  selected?: boolean;
  filterKey?: string; // optional key to toggle common filterBy
  siteStatus?: number | undefined;
}

const SensorCard = ({ title, value, icon, color, onClick, selected = false, filterKey, siteStatus }: StatsCardProps) => {
  const { filters, setFilters } = useTableFilters('site-analytics');

  const computedSelected =
    filterKey !== undefined && filterKey !== null
      ? filters?.filterBy === filterKey
      : siteStatus !== undefined
        ? filters?.siteStatus === siteStatus
        : selected;

  const handleToggleFilter = () => {
    const hasFilterKey = filterKey !== undefined && filterKey !== null;
    const hasSiteStatus = siteStatus !== undefined;

    // If neither provided, fall back to onClick if any
    if (!hasFilterKey && !hasSiteStatus) {
      return onClick?.();
    }

    const next = { ...filters } as any;
    let changed = false;

    if (hasFilterKey) {
      if (filters?.filterBy === filterKey) {
        delete next.filterBy;
      } else {
        next.filterBy = filterKey;
      }
      changed = true;
    }

    if (hasSiteStatus) {
      if (filters?.siteStatus === siteStatus) {
        delete next.siteStatus;
      } else {
        next.siteStatus = siteStatus;
      }
      changed = true;
    }

    if (changed) {
      setFilters(next);
    }
  };
  return (
    <Card
      style={{
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        // border: color ? `0.2px solid ${color}` : undefined,
        width: '100%',
        gap: 8,
        transition: 'border 0.15s ease-in-out',
        cursor: onClick || filterKey !== undefined || siteStatus !== undefined ? 'pointer' : undefined,
        border: computedSelected ? `2px solid ${color ?? '#1976d2'}` : '2px solid transparent'
      }}
      onClick={handleToggleFilter}
      role={onClick || filterKey !== undefined || siteStatus !== undefined ? 'button' : undefined}
      tabIndex={onClick || filterKey !== undefined || siteStatus !== undefined ? 0 : -1}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <Typography color="text.primary" variant="h5">
          {title}
        </Typography>
        {icon}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Typography variant="h1" style={{ color: color }}>
          {value}
        </Typography>
      </div>
    </Card>
  );
};

export default SensorCard;
