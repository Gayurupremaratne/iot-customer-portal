import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface ICustomerState {
  customers: any;
  setCustomers: (menu: any) => void;
  clear: () => void;
}

const initialState = {
  customers: ''
};

export const useCustomerStore = create<ICustomerState>()(
  devtools(
    (set) => ({
      ...initialState,
      setCustomers: (customers: any) => set(() => ({ customers })),
      clear: () =>
        set(() => ({
          ...initialState
        }))
    }),
    {
      name: 'customer-store'
    }
  )
);
