import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type TableFilters = {
  [tableKey: string]: Record<string, any>;
};

type TableFilterStore = {
  filters: TableFilters;
  setFilter: (tableKey: string, filter: Record<string, any>) => void;
  updateFilter: (tableKey: string, partial: Record<string, any>) => void;
  resetFilter: (tableKey: string) => void;
  getFilter: (tableKey: string) => Record<string, any> | undefined;
};

export const useTableFilterStore = create<TableFilterStore>()(
  persist(
    (set, get) => ({
      filters: {},

      setFilter: (tableKey, filter) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [tableKey]: filter
          }
        })),

      updateFilter: (tableKey, partial) =>
        set((state) => ({
          filters: {
            ...state.filters,
            [tableKey]: {
              ...state.filters[tableKey],
              ...partial
            }
          }
        })),

      resetFilter: (tableKey) =>
        set((state) => {
          const { [tableKey]: _, ...rest } = state.filters;
          return { filters: rest };
        }),

      getFilter: (tableKey) => get().filters[tableKey]
    }),
    {
      name: 'table-filters-storage'
    }
  )
);
