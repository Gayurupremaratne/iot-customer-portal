import { Box, Stack, Typography } from '@mui/material';
import { PriorityOption } from '../constants/priorities';
import { ArrowCircleLeft2 } from 'iconsax-react';
import { Tooltip } from '@mui/material';
import { useRouter } from 'next/navigation';
import Status from './status';
import { StatusType } from 'types/incident';
import Priority from './priority';

interface IncidentHeaderProps {
  unit: number;
  siteId: string;
  inId: string;
  status: string;
  title: string | null;
  incidentId: string | null;
  serviceObject: {
    name: string;
  };
  priority: PriorityOption;
  units?: number[] | null;
}

export const IncidentHeader = ({ title, incidentId, siteId, units, serviceObject, priority, status, inId }: IncidentHeaderProps) => {
  const router = useRouter();

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 }
      }}
    >
      <Box sx={{ mb: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', gap: 2, flexGrow: 1 }}>
        <Tooltip title="Back" arrow>
          <ArrowCircleLeft2
            onClick={() => {
              router.back();
            }}
            style={{ cursor: 'pointer' }}
          />
        </Tooltip>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography
            variant="h6"
            sx={{
              color: 'text.primary',
              fontWeight: 600,
              fontSize: { xs: '1.5rem', sm: '1.75rem' }
            }}
          >
            {incidentId}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: 'text.primary',
              fontWeight: 500,
              fontSize: { xs: '1.2rem', sm: '1.4rem' }
            }}
          >
            | {title}
          </Typography>
        </Stack>
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems="center" spacing={{ xs: 2, sm: 3 }}>
        {/* Service ID */}
        <Stack spacing={0.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" color="textSecondary">
            Site ID
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.primary'
            }}
          >
            {siteId}
          </Typography>
        </Stack>

        {/* Host Name */}
        <Stack spacing={0.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Host Name
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.primary'
            }}
          >
            {serviceObject.name}
          </Typography>
        </Stack>
        {/* Affected Unit */}
        <Stack spacing={0.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" color="textSecondary">
            Affected Unit(s)
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: 'text.primary'
            }}
          >
            {units && units.length > 0 ? units.join(', ') : 'null'}
          </Typography>
        </Stack>

        {/* Priority */}
        <Stack spacing={0.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" color="textSecondary">
            Priority
          </Typography>
          <Priority currentPriority={priority} incidentId={inId} />
        </Stack>

        {/* Status */}
        <Stack spacing={0.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Typography variant="body2" color="textSecondary">
            Status
          </Typography>
          <Status currentStatus={status as StatusType} incidentId={inId} />
        </Stack>
      </Stack>
    </Box>
  );
};
