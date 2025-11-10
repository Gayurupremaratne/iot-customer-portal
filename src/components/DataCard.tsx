// MATERIAL - UI
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';

// TYPES
import { GenericCardProps } from 'types/root';
import { Stack } from '@mui/material';
import { MainCard } from './MainCard';

interface DataCardProps extends GenericCardProps {}

const DataCard = ({ primary, secondary, iconPrimary, color }: DataCardProps) => {
  const IconPrimary = iconPrimary!;
  const primaryIcon = iconPrimary ? <IconPrimary size={44} /> : null;

  return (
    <MainCard>
      <Grid container justifyContent="space-between" alignItems="center">
        <Grid item>
          <Stack spacing={0.25}>
            <Typography variant="body1" color="text.secondary">
              {primary}
            </Typography>
            <Typography variant="h3">{secondary}</Typography>
          </Stack>
        </Grid>
        <Grid item sx={{ color: color }}>
          {primaryIcon}
        </Grid>
      </Grid>
    </MainCard>
  );
};

export default DataCard;
