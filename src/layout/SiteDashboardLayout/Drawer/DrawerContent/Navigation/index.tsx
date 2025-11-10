import { useLayoutEffect, useState } from 'react';

// MATERIAL - UI
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';

// PROJECT IMPORTS
import NavItem from './NavItem';
import NavGroup from './NavGroup';

import useConfig from 'hooks/useConfig';
import { HORIZONTAL_MAX_ITEM } from 'config';
// TYPES
import { NavItemType } from 'types/menu';
import { MenuOrientation } from 'types/config';
import { useMenuStore } from 'store/menu';
import { useAuthStore } from 'store/auth';
import { Subjects, Actions } from 'types/user-permissions';

const Navigation = () => {
  const theme = useTheme();

  const downLG = useMediaQuery(theme.breakpoints.down('lg'));

  const { menuOrientation } = useConfig();
  const { isDashboardDrawerSiteMenuOpened, siteMenu } = useMenuStore((state) => state);
  const drawerOpen = isDashboardDrawerSiteMenuOpened;

  const [selectedItems, setSelectedItems] = useState<string | undefined>('');
  const [selectedLevel, setSelectedLevel] = useState<number>(0);
  const [menuItems, setMenuItems] = useState<{ items: NavItemType[] }>({ items: [] });
  const { user } = useAuthStore();

  useLayoutEffect(() => {
    setMenuItems({ items: allowedMenu(siteMenu) });
    // eslint-disable-next-line
  }, [siteMenu]);

  const allowedMenu = (menu: NavItemType[]): NavItemType[] => {
    const hideFromSiteMenu = [''];

    const hasAdminPermission = () => {
      return user?.role?.RolePermission?.some(
        (rp) => rp?.permission?.subject === Subjects.ALL && rp?.permission?.action === Actions.manage
      );
    };

    if (hasAdminPermission()) {
      return menu;
    }

    const hasPermission = (subject: string, action: string) => {
      return user?.role?.RolePermission?.some((rp) => rp?.permission?.subject === subject && rp?.permission?.action === action);
    };

    const hasPermissionToGroup = (children: NavItemType[], action: string) => {
      const resp = children.some((child) => hasPermission(child?.id as string, action));
      return resp;
    };

    const removeMasterItems: NavItemType[] | undefined = menu
      ?.map((item) => {
        if (item.isMaster && !user?.organization?.masterOrganization && hideFromSiteMenu.includes(item.id as string)) {
          return undefined;
        }
        return item;
      })
      .filter((item): item is NavItemType => item !== undefined);

    const filteredMenuChildren: NavItemType[] | undefined = removeMasterItems
      ?.map((item) => {
        // if (item.type === 'group' && hasPermissionToGroup(item?.children as NavItemType[], Actions.read) && checkMasterPermission(item.children as NavItemType[])) {
        if (item.type === 'group' && hasPermissionToGroup(item?.children as NavItemType[], Actions.read)) {
          if (item.children) {
            item.children = item.children.filter((subItem) => hasPermission(subItem?.id as string, Actions.read));
          }
          return item;
        }
        return null;
      })
      .filter((item): item is NavItemType => item !== null);

    return filteredMenuChildren;
  };

  const isHorizontal = menuOrientation === MenuOrientation.HORIZONTAL && !downLG;

  const lastItem = isHorizontal ? HORIZONTAL_MAX_ITEM : null;
  let lastItemIndex = menuItems.items.length - 1;
  let remItems: NavItemType[] = [];
  let lastItemId: string;

  if (lastItem && lastItem < menuItems.items.length) {
    lastItemId = menuItems.items[lastItem - 1].id!;
    lastItemIndex = lastItem - 1;
    remItems = menuItems.items.slice(lastItem - 1, menuItems.items.length).map((item) => ({
      title: item.title,
      elements: item.children,
      icon: item.icon
    }));
  }

  const navGroups = menuItems?.items?.slice(0, lastItemIndex + 1).map((item, index) => {
    switch (item.type) {
      case 'group':
        if (item.url && item.id !== lastItemId) {
          return (
            <List key={item.id} {...(isHorizontal && { sx: { mt: 0.5 } })}>
              {!isHorizontal && index !== 0 && <Divider sx={{ my: 0.5 }} />}
              <NavItem item={item} level={1} isParents />
            </List>
          );
        }

        return (
          <NavGroup
            key={item.id}
            setSelectedItems={setSelectedItems}
            setSelectedLevel={setSelectedLevel}
            selectedLevel={selectedLevel}
            selectedItems={selectedItems}
            lastItem={lastItem!}
            remItems={remItems}
            lastItemId={lastItemId}
            item={item}
          />
        );
      default:
        return (
          <Typography key={item.id} variant="h6" color="error" align="center">
            Fix - Navigation Group
          </Typography>
        );
    }
  });

  return (
    <Box
      sx={{
        pt: drawerOpen ? (isHorizontal ? 0 : 2) : 0,
        '& > ul:first-of-type': { mt: 0 },
        display: isHorizontal ? { xs: 'block', lg: 'flex' } : 'block'
      }}
    >
      {navGroups}
    </Box>
  );
};

export default Navigation;
