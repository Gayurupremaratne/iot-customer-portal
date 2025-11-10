'use client';

import {
  Buildings2,
  Calendar,
  Devices,
  Notification1,
  Chart,
  KyberNetwork,
  ReceiptSearch,
  UserEdit,
  ReceiptText,
  Warning2,
  Setting2,
  CloudSnow,
  SmsNotification,
  ChartSquare,
  Flash,
  StatusUp,
  BatteryFull,
  Electricity
} from 'iconsax-react';
import { NavItemType } from 'types/menu';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const icons = {
  overview: ReceiptSearch,
  zone: Buildings2,
  device: Devices,
  calendar: Calendar,
  user: UserEdit,
  chart: Chart,
  remark: ReceiptText,
  alertConfig: Notification1,
  incident: Warning2,
  serviceRequest: Setting2,
  gateway: KyberNetwork,
  refrigerator: CloudSnow,
  generator: Flash,
  smartSocket: Electricity,
  smsNotification: SmsNotification,
  analytics: ChartSquare,
  siteAnalytics: StatusUp,
  batteryMonitor: BatteryFull
};

const MenuItems: NavItemType = {
  id: 'group-dashboard',
  title: 'dashboard',
  type: 'group',
  icon: 'dashboard',
  children: [
    {
      id: 'site-analytics',
      title: 'Site Analytics',
      type: 'item',
      url: '/site-analytics',
      icon: 'siteAnalytics',
      target: false
    },
    {
      id: 'site',
      title: 'Site Summary',
      type: 'item',
      url: '/site-summary',
      icon: 'dashboard',
      target: false
    },
    {
      id: 'organization',
      title: 'Customer',
      type: 'item',
      url: '/customer',
      icon: 'customer',
      target: false
    },
    {
      id: 'user',
      title: 'Users',
      type: 'collapse',
      icon: 'user',
      children: [
        {
          id: 'role',
          title: 'Manage Roles',
          type: 'item',
          url: '/role',
          breadcrumbs: true,
          child: true
        },
        {
          id: 'user',
          title: 'Manage Users',
          type: 'item',
          url: '/users',
          breadcrumbs: true,
          child: true
        },
        {
          id: 'invite',
          title: 'Manage Invitations',
          type: 'item',
          url: '/invitations',
          breadcrumbs: true,
          child: true
        }
      ]
    },
    {
      id: 'site-activity-report',
      title: 'Site Visit Report',
      type: 'item',
      url: '/site-visit-report',
      icon: 'siteVisitLog',
      target: false
    },
    {
      id: 'battery-monitor',
      title: 'Battery Monitor',
      type: 'item',
      url: '/battery-monitor',
      icon: 'batteryMonitor',
      target: false
    },
    {
      id: 'incident',
      title: 'Incidents',
      type: 'item',
      url: '/all-incidents',
      icon: 'Incidents',
      target: false
    },
    {
      id: 'global-service-request',
      title: 'Service Requests',
      type: 'item',
      url: '/all-service-requests',
      icon: 'serviceRequest',
      target: false
    },
    {
      id: 'notification',
      title: 'Notifications',
      type: 'item',
      url: '/notifications',
      icon: 'smsNotification',
      target: false
    },
    {
      id: 'dlc3holiday-template',
      title: 'Holidays',
      type: 'item',
      url: '/holiday',
      icon: 'calendar',
      target: false
    },
    {
      id: 'analytics',
      title: 'Analytics',
      type: 'collapse',
      icon: icons.analytics,
      children: [
        {
          id: 'ims-analytics',
          title: 'IMS Analytics',
          type: 'item',
          url: '/ims-analytics',
          breadcrumbs: true,
          child: true
        },
        {
          id: 'cmms-analytics',
          title: 'CMMS Analytics',
          type: 'item',
          url: '/cmms-analytics',
          breadcrumbs: true,
          child: true
        }
      ]
    }
  ]
};

const SiteMenuItems: NavItemType[] = [
  {
    id: 'site',
    title: 'dlc',
    type: 'group',
    icon: 'dashboard',
    isMaster: false,
    children: [
      {
        id: 'site',
        title: 'Overview',
        type: 'item',
        url: 'overview',
        icon: icons.overview,
        target: false
      }
    ]
  },
  {
    id: 'device-lorawan',
    title: 'lorawan',
    type: 'group',
    icon: 'dashboard',
    isMaster: false,
    children: [
      {
        id: 'zone',
        title: 'Zones',
        type: 'item',
        url: 'zone',
        icon: icons.zone,
        target: false
      },
      {
        id: 'device',
        title: 'Devices',
        type: 'item',
        url: 'device',
        icon: icons.device,
        target: false
      },
      {
        id: 'gateway',
        title: 'Gateways',
        type: 'item',
        url: 'gateway',
        icon: icons.gateway,
        target: false
      }
    ]
  },
  {
    id: 'monitoring',
    title: 'monitoring system',
    type: 'group',
    icon: 'dashboard',
    isMaster: false,
    children: [
      {
        id: 'refrigerator',
        title: 'Refrigerator',
        type: 'item',
        url: 'refrigerator',
        icon: icons.refrigerator,
        target: false
      },
      {
        id: 'generator',
        title: 'Generator',
        type: 'item',
        url: 'generator',
        icon: icons.generator,
        target: false
      },
      {
        id: 'smart-socket',
        title: 'Smart Socket',
        type: 'item',
        url: 'smart-socket',
        icon: icons.smartSocket,
        target: false
      }
    ]
  },
  {
    id: 'ticket',
    title: 'Asset Management',
    type: 'group',
    icon: 'dashboard',
    isMaster: true,
    children: [
      {
        id: 'incident',
        title: 'Incident',
        type: 'item',
        url: 'incident',
        icon: icons.incident,
        target: false
      },
      {
        id: 'service-request',
        title: 'Service Requests',
        type: 'item',
        url: 'service-request',
        icon: icons.serviceRequest,
        target: false
      }
    ]
  },
  {
    id: 'report',
    title: 'Reports',
    type: 'group',
    icon: 'dashboard',
    isMaster: false,
    children: [
      {
        id: 'report-unit-activity',
        title: 'Unit Activity Report',
        type: 'item',
        url: 'unit-activity-report',
        icon: icons.chart,
        target: false
      },
      {
        id: 'report-holiday',
        title: 'Holiday Report',
        type: 'item',
        url: 'holiday-report',
        icon: icons.calendar,
        target: false
      },
      {
        id: 'report-user-activity',
        title: 'User Activity Report',
        type: 'item',
        url: 'user-activity-report',
        icon: icons.user,
        target: false
      }
    ]
  },
  {
    id: 'event',
    title: 'Event',
    type: 'group',
    icon: 'dashboard',
    isMaster: true,
    children: [
      {
        id: 'event',
        title: 'Events',
        type: 'item',
        url: 'event',
        icon: icons.overview,
        target: false
      }
    ]
  }
];

interface IMenuState {
  hostName: string;
  setHostName: (hostName: string) => void;
  menu: NavItemType;
  setMenu: (menu: NavItemType) => void;
  siteMenu: NavItemType[];
  setSiteMenu: (siteMenu: NavItemType[]) => void;
  openedItem: string;
  setOpenedItem: (openedItem: string) => void;
  openedComponent: string;
  setOpenedComponent: (openedComponent: string) => void;
  openedHorizontalItem: string | null;
  setOpenedHorizontalItem: (openedHorizontalItem: string) => void;
  isDashboardDrawerOpened: boolean;
  setIsDashboardDrawerOpened: (isDashboardDrawerOpened: boolean) => void;
  openedSiteMenuItem: string;
  setOpenedSiteMenuItem: (openedSiteMenuItem: string) => void;
  openedSiteMenuComponent: string;
  setOpenedSiteMenuComponent: (openedSiteMenuComponent: string) => void;
  openedHorizontalSiteMenuItem: string | null;
  setOpenedHorizontalSiteMenuItem: (openedHorizontalSiteMenuItem: string) => void;
  isDashboardDrawerSiteMenuOpened: boolean;
  setIsDashboardDrawerSiteMenuOpened: (isDashboardDrawerSiteMenuOpened: boolean) => void;
  isComponentDrawerOpened: boolean;
  setIsComponentDrawerOpened: (isComponentDrawerOpened: boolean) => void;
  clear: () => void;
}

const initialState = {
  hostName: '',
  menu: MenuItems,
  siteMenu: SiteMenuItems,
  openedItem: '',
  openedComponent: '',
  openedHorizontalItem: null,
  isDashboardDrawerOpened: false,
  isComponentDrawerOpened: false,
  isDashboardDrawerSiteMenuOpened: false,
  openedHorizontalSiteMenuItem: null,
  openedSiteMenuComponent: '',
  openedSiteMenuItem: ''
};

export const useMenuStore = create<IMenuState>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setHostName: (hostName: string) => set(() => ({ hostName })),
        setMenu: (menu: NavItemType) => set(() => ({ menu })),
        setSiteMenu: (siteMenu: NavItemType[]) => set(() => ({ siteMenu })),
        setOpenedItem: (openedItem: string) => set(() => ({ openedItem })),
        setOpenedComponent: (openedComponent: string) => set(() => ({ openedComponent })),
        setOpenedHorizontalItem: (openedHorizontalItem: string | null) => set(() => ({ openedHorizontalItem })),
        setIsComponentDrawerOpened: (isComponentDrawerOpened: boolean) => set(() => ({ isComponentDrawerOpened })),
        setIsDashboardDrawerOpened: (isDashboardDrawerOpened: boolean) => set(() => ({ isDashboardDrawerOpened })),
        setOpenedSiteMenuItem: (openedSiteMenuItem: string) => set(() => ({ openedSiteMenuItem })),
        setOpenedSiteMenuComponent: (openedSiteMenuComponent: string) => set(() => ({ openedSiteMenuComponent })),
        setOpenedHorizontalSiteMenuItem: (openedHorizontalSiteMenuItem: string | null) => set(() => ({ openedHorizontalSiteMenuItem })),
        setIsDashboardDrawerSiteMenuOpened: (isDashboardDrawerSiteMenuOpened: boolean) => set(() => ({ isDashboardDrawerSiteMenuOpened })),
        clear: () =>
          set(() => ({
            ...initialState
          }))
      }),
      {
        name: 'menu-store',
        partialize: (state) => ({
          hostName: state.hostName
        })
      }
    )
  )
);
