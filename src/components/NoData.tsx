import { Grid, Typography } from '@mui/material';
import NoDataSVG from '../../public/assets/icons/NoDataSVG';

export const NoDataCard = ({ msg }: { msg: string }) => {
  return (
    <Grid>
      <NoDataSVG />
      <Typography align="center" color="secondary">
        {msg}
      </Typography>
    </Grid>
  );
};
