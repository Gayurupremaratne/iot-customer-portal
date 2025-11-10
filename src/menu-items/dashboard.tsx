// third-party
import { FormattedMessage } from 'react-intl';

// assets
import {
  Box1,
  Home3,
  HomeTrendUp,
  Profile2User,
  SecurityUser,
  UserSquare,
  UserOctagon,
  Buildings2,
  Devices,
  Notification1,
  Activity,
  Warning2,
  Setting2,
  SmsNotification,
  ChartSquare,
  Calendar,
  StatusUp,
  BatteryFull
} from 'iconsax-react';

// type
import { NavItemType } from 'types/menu';
import { User } from 'types/auth';
import { Actions, Subjects } from 'types/user-permissions';

const icons = {
  dashboard: HomeTrendUp,
  userManagement: UserOctagon,
  customers: Profile2User,
  components: Box1,
  loading: Home3,
  customer: UserSquare,
  user: Profile2User,
  role: SecurityUser,
  zone: Buildings2,
  device: Devices,
  alert: Notification1,
  siteVisitLog: Activity,
  Incidents: Warning2,
  serviceRequest: Setting2,
  smsNotification: SmsNotification,
  analytics: ChartSquare,
  calendar: Calendar,
  siteAnalytics: StatusUp,
  batteryMonitor: BatteryFull
};

export const MenuFromAPI = (user: User, menu: NavItemType) => {
  let filteredMenu = menu;
  const { role } = user;

  const hideFromCustomerMenu = ['organization', 'battery-monitor'];
  const hasSiteAccess = ['site-analytics'];

  const mapMenu = (menu: NavItemType): NavItemType => {
    if (!menu?.children) {
      return menu;
    }

    const filteredChildren = menu.children
      .map((child) => mapMenu(child))
      .filter((child) => !hideFromCustomerMenu.includes(child.id as string));

    return { ...menu, children: filteredChildren };
  };

  const allowedMenu = (menu: NavItemType): NavItemType => {
    const hasAdminPermission = () => {
      return role?.RolePermission?.some((rp) => rp?.permission?.subject === Subjects.ALL && rp?.permission?.action === Actions.manage);
    };

    if (hasAdminPermission()) {
      return menu;
    }

    const hasPermission = (subject: string, action: string) => {
      if (hasSiteAccess.includes(subject)) {
        return true;
      }
      return role?.RolePermission?.some((rp) => rp?.permission?.subject === subject && rp?.permission?.action === action);
    };

    const filteredMenuChildren: NavItemType[] | undefined = menu?.children
      ?.map((item) => {
        if (item.type !== 'collapse' && hasPermission(item?.id as string, Actions.read)) {
          return item;
        } else if (item.type === 'collapse') {
          if (item.children) {
            item.children = item.children.filter((subItem) => hasPermission(subItem?.id as string, Actions.read));
          }
          return item;
        }
        return null;
      })
      .filter((item): item is NavItemType => item !== null);

    return { ...menu, children: filteredMenuChildren };
  };

  if (user) {
    if (menu && menu?.children && !user?.organization?.masterOrganization) {
      filteredMenu = mapMenu(menu);
    } else {
      filteredMenu = menu;
    }
  }

  if (role) {
    if (menu && menu?.children) {
      filteredMenu = allowedMenu(filteredMenu);
    }
  }

  const subChildrenList = (children: NavItemType[]) => {
    return children?.map((subList: NavItemType) => {
      return fillItem(subList);
    });
  };

  const itemList = (subList: NavItemType) => {
    const list = fillItem(subList);

    // if collapsible item, we need to feel its children as well
    if (subList.type === 'collapse') {
      list.children = subChildrenList(subList.children!);
    }
    return list;
  };

  const childrenList: NavItemType[] | undefined = filteredMenu?.children?.map((subList: NavItemType) => {
    return itemList(subList);
  });
  const menuList = fillItem(filteredMenu, childrenList);
  return menuList;
};

function fillItem(item: NavItemType, children?: NavItemType[] | undefined) {
  return {
    ...item,
    title: <FormattedMessage id={`${item?.title}`} />,
    // @ts-expect-error: icon may not exist in icons
    icon: icons[item?.icon],
    ...(children && { children })
  };
}
