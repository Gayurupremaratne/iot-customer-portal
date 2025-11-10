// MATERIAL - UI
import { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';

// PROJECT IMPORTS
import Profile from './Profile';

import useConfig from 'hooks/useConfig';
import DrawerHeader from 'layout/DashboardLayout/Drawer/DrawerHeader';

// TYPES
import { MenuOrientation } from 'types/config';
import ThemeChanger from './ThemeChanger';
import ReminderPage from 'layout/DashboardLayout/Header/HeaderContent/Reminder';

const HeaderContent = () => {
  const { menuOrientation } = useConfig();
  const downLG = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));

  return (
    <>
      {menuOrientation === MenuOrientation.HORIZONTAL && !downLG && <DrawerHeader open={true} />}
      {<Box sx={{ width: '100%', ml: 1 }} />}
      <ThemeChanger />
      <ReminderPage />
      {!downLG && <Profile />}
    </>
  );
};

export default HeaderContent;
