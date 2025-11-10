// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import Transitions from 'components/@extended/Transitions';
import { Site } from 'types/site';
import { capitalizeFirstLetter, formatDateTime } from 'utils/formatter';
import { MainCard } from '@components/MainCard';
import { Chip } from '@mui/material';

export interface Props {
  data: Site;
}

const SiteView = ({ data }: Props) => {
  const theme = useTheme();
  const matchDownMD = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <TableRow sx={{ '&:hover': { bgcolor: 'transparent !important' }, overflow: 'hidden' }}>
      <TableCell colSpan={15} sx={{ p: 2.5, overflow: 'hidden' }}>
        <Transitions direction="down" in={true} type="slide">
          <Grid container spacing={2.5} sx={{ pl: { xs: 0, sm: 5, md: 6, lg: 10, xl: 10 } }}>
            <Grid item lg={4} md={4} sm={5} xl={3} xs={12}>
              <MainCard sx={{ width: '100%' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <Stack alignItems="center" spacing={2.5}>
                      {/* <Avatar alt="Avatar 1" size="xl" src={`${avatarImage}/avatar-${data.avatar}.png`} /> */}
                      <Stack alignItems="center" spacing={0.5}>
                        <Typography variant="h5">{data.hostName}</Typography>
                        <Typography color="secondary">
                          {data.country ? data.country : '-'} , {data.state ? data.state : '-'}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Grid>
                  <Grid item xs={12}>
                    <Divider />
                  </Grid>
                </Grid>
                <Grid item xs={12}>
                  <List aria-label="main mailbox folders" sx={{ py: 0, '& .MuiListItemIcon-root': { minWidth: 32 } }}>
                    <ListItem divider={!matchDownMD}>
                      <Grid container spacing={3}>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Offline Units</Typography>
                            {data.offline && data.totalUnits ? (
                              <Chip
                                color="error"
                                label={`${data.offline}/${data.totalUnits}`}
                                size="medium"
                                sx={{ width: '80px' }}
                                variant="filled"
                              />
                            ) : data.offline === '0' ? (
                              '0'
                            ) : (
                              '-'
                            )}
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Errors</Typography>
                            {data.errors ? (
                              <Chip color="error" label={data.errors} size="medium" sx={{ width: '80px' }} variant="filled" />
                            ) : data.errors === '0' ? (
                              '0'
                            ) : (
                              '-'
                            )}
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Warnings (4hrs)</Typography>
                            {data.warnings ? (
                              <Chip color="primary" label={data.warnings} size="medium" sx={{ width: '80px' }} variant="filled" />
                            ) : data.warnings === '0' ? (
                              '0'
                            ) : (
                              '-'
                            )}
                          </Stack>
                        </Grid>
                      </Grid>
                    </ListItem>
                  </List>
                </Grid>
              </MainCard>
            </Grid>
            <Grid item lg={8} md={8} sm={7} xl={9} xs={12}>
              <Stack spacing={2.5}>
                <MainCard title="Site Details">
                  <List sx={{ py: 0 }}>
                    <ListItem divider={!matchDownMD}>
                      <Grid container spacing={3}>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">DB version</Typography>
                            <Typography>{data.dbVersion ? data.dbVersion : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Software verison</Typography>
                            <Typography>{data.swVersion ? data.swVersion : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Current State</Typography>
                            <Typography>{data.currentState ? capitalizeFirstLetter(data.currentState) : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Type</Typography>
                            <Typography>{data.type ? capitalizeFirstLetter(data.type) : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Install Date</Typography>
                            <Typography>{data.installDate ? formatDateTime(data.installDate, 'date') : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Install Type</Typography>
                            <Typography>{data.installType ? capitalizeFirstLetter(data.installType) : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Club Number</Typography>
                            <Typography>{data.clubNumber ? data.clubNumber : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Public IP</Typography>
                            <Typography>{data.publicIp ? data.publicIp : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">VPN IP</Typography>
                            <Typography>{data.vpnIp ? data.vpnIp : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">External IP</Typography>
                            <Typography>{data.externalIp ? data.externalIp : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">MACAddress</Typography>
                            <Typography>{data.macAddress ? data.macAddress : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Port number</Typography>
                            <Typography>{data.portNumber ? data.portNumber : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Current Load</Typography>
                            <Typography>{data.currentload ? data.currentload : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Tstat Type</Typography>
                            <Typography>{data.tstatType ? capitalizeFirstLetter(data.tstatType) : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">On cool</Typography>
                            <Typography>{data.onCool ? data.onCool : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">On heat</Typography>
                            <Typography>{data.onHeat ? data.onHeat : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Email</Typography>
                            <Typography>{data.email ? data.email : '-'}</Typography>
                          </Stack>
                        </Grid>
                        <Grid item md={6} xs={12}>
                          <Stack spacing={0.5}>
                            <Typography color="secondary">Contact number</Typography>
                            <Typography>{data.contactNumber ? data.contactNumber : '-'}</Typography>
                          </Stack>
                        </Grid>
                      </Grid>
                    </ListItem>
                  </List>
                </MainCard>
              </Stack>
            </Grid>
          </Grid>
        </Transitions>
      </TableCell>
    </TableRow>
  );
};

export default SiteView;
