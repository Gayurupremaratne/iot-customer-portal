import { useTableFilterStore } from 'store/tableFilterStore';

// Common hook to access persisted state filters, sorting and pagination in table components
export const useTableFilters = (tableKey: string) => {
  const { filters, setFilter, updateFilter, resetFilter } = useTableFilterStore();

  const currentFilters = filters[tableKey] || {};

  return {
    filters: currentFilters,
    setFilters: (newFilters: Record<string, any>) => setFilter(tableKey, newFilters),
    updateFilters: (partial: Record<string, any>) => updateFilter(tableKey, partial),
    resetFilters: () => resetFilter(tableKey)
  };
};
