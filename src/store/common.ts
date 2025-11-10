import { Alert, AlertType } from 'types/alert';
import { OptionType } from 'types/common';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface ICommonState {
  search: string;
  setSearch: (search: string) => void;
  sort: string;
  setSort: (sort: string) => void;
  pageNumber: number;
  setPageNumber: (pageNumber: number) => void;
  perPage: number;
  setPerPage: (perPage: number) => void;
  filter: number | null;
  setFilter: (filter: number | null) => void;
  visibleColumn: string[];
  setVisibleColumns: (visibleColumn: string[]) => void;
  alertTypes: AlertType[];
  setAlertTypes: (alertTypes: AlertType[]) => void;
  alerts: Alert[];
  setAlerts: (alertTypes: Alert[]) => void;
  globalAlertSeverity: string;
  clearCommonStore: () => void;
  isDlc2: boolean;
  setIsDlc2: (isDlc2: boolean) => void;
  status: number | null;
  setStatus: (status: number | null) => void;
  state: OptionType | null;
  setState: (state: OptionType | null) => void;
  organizationId: string | null;
  setOrganization: (organizationId: string | null) => void;
  orgName: string | null;
  setOrgName: (orgName: string | null) => void;
}

const initialState = {
  search: '',
  sort: '',
  pageNumber: 1,
  perPage: 10,
  filter: null,
  visibleColumn: ['id', 'outsideTemperature', 'outsideHumidity', 'demandManagement', 'connections'],
  alertTypes: [],
  alerts: [],
  globalAlertSeverity: '',
  isDlc2: false,
  state: null,
  status: null,
  organizationId: null,
  orgName: null
};

export const useCommonStore = create<ICommonState>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setSearch: (search: string) => set(() => ({ search })),
        setSort: (sort: string) => set(() => ({ sort })),
        setPageNumber: (pageNumber: number) => set(() => ({ pageNumber })),
        setPerPage: (perPage: number) => set(() => ({ perPage })),
        setFilter: (filter: number | null) => set(() => ({ filter })),
        setVisibleColumns: (visibleColumn: string[]) => set(() => ({ visibleColumn })),
        setAlertTypes: (alertTypes: AlertType[]) => set(() => ({ alertTypes })),
        setAlerts: (alerts: Alert[]) => set(() => ({ alerts })),
        setIsDlc2: (isDlc2: boolean) => set(() => ({ isDlc2 })),
        setState: (state: OptionType | null) => set(() => ({ state })),
        setStatus: (status: number | null) => set(() => ({ status })),
        setOrganization: (organizationId: string | null) => set(() => ({ organizationId })),
        setOrgName: (orgName: string | null) => set(() => ({ orgName })),
        clearCommonStore: () =>
          set(() => ({
            ...initialState
          }))
      }),
      {
        name: 'common-storage'
      }
    )
  )
);
