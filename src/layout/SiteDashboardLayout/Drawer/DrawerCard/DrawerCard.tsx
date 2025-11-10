import { MainCard } from '@components/MainCard';
import { Fab } from '@mui/material';
import { Grid, Typography, Stack } from '@mui/material';
import { Box } from '@mui/system';
import { HomeTrendUp } from 'iconsax-react';
import { useParams, useRouter } from 'next/navigation';
import { useMenuStore } from 'store/menu';
import { routes } from 'types/routes';

const DrawerCard = () => {
  const router = useRouter();
  const { isDashboardDrawerSiteMenuOpened } = useMenuStore((state) => state);
  const params = useParams();
  const { id } = params;
  return (
    <>
      {isDashboardDrawerSiteMenuOpened ? (
        <Grid item xs={12} padding={2}>
          <MainCard content={false}>
            <Box sx={{ p: 2 }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Fab
                    color="primary"
                    aria-label="Back"
                    size="small"
                    onClick={() => {
                      router.push(routes.SITE_SUMMARY);
                    }}
                  >
                    <HomeTrendUp style={{ fontSize: '1.3rem' }} />
                  </Fab>
                  <Stack>
                    <Typography variant="subtitle1">{id}</Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Box>
          </MainCard>
        </Grid>
      ) : (
        <Stack alignItems="center" justifyContent="center">
          <Fab
            color="primary"
            aria-label="Back"
            size="small"
            onClick={() => {
              router.push(routes.SITE_SUMMARY);
            }}
          >
            <HomeTrendUp style={{ fontSize: '1.3rem' }} />
          </Fab>
        </Stack>
      )}
    </>
  );
};

export default DrawerCard;
