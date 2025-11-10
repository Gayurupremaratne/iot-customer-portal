import moment from 'moment';
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface FilterState {
  status: string | undefined;
  startDate: Date | null;
  endDate: Date | null;
  site: string | undefined;
  organization: string | undefined;
  updatedTime: Date | null;
  priority: string | undefined;
  createdBy: string | undefined;
  setStatus: (status: string | undefined) => void;
  setStartDate: (startDate: Date | null) => void;
  setEndDate: (endDate: Date | null) => void;
  setSite: (site: string | undefined) => void;
  setOrganization: (organization: string | undefined) => void;
  setUpdatedTime: (updatedTime: Date | null) => void;
  setPriority: (priority: string | undefined) => void;
  setCreatedBy: (createdBy: string | undefined) => void;
  resetFilters: () => void;
}

const now = moment();
const endOfToday = now.clone().endOf('day').toDate();
const startOfDayBefore = now.clone().subtract(7, 'days').startOf('day').toDate();

const initialState: Omit<
  FilterState,
  | 'setStatus'
  | 'setStartDate'
  | 'setEndDate'
  | 'setSite'
  | 'setOrganization'
  | 'setUpdatedTime'
  | 'setPriority'
  | 'setCreatedBy'
  | 'resetFilters'
> = {
  status: undefined,
  startDate: startOfDayBefore,
  endDate: endOfToday,
  site: undefined,
  organization: undefined,
  updatedTime: now.toDate(),
  priority: undefined,
  createdBy: undefined
};

export const useFilterStore = create<FilterState>()(
  devtools(
    (set) => ({
      ...initialState,
      setStatus: (status) => set(() => ({ status })),
      setStartDate: (startDate) => set(() => ({ startDate })),
      setEndDate: (endDate) => set(() => ({ endDate })),
      setSite: (site) => set(() => ({ site })),
      setOrganization: (organization) => set(() => ({ organization })),
      setUpdatedTime: (updatedTime) => set(() => ({ updatedTime })),
      setPriority: (priority) => set(() => ({ priority })),
      setCreatedBy: (createdBy) => set(() => ({ createdBy })),
      resetFilters: () => set(() => ({ ...initialState }))
    }),
    { name: 'filter-store' }
  )
);
