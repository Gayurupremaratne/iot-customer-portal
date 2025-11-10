import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface IFirebaseState {
  firebaseToken: any;
  setFirebaseToken: (menu: any) => void;
  clear: () => void;
}

const initialState = {
  firebaseToken: ''
};

export const useFirebaseStore = create<IFirebaseState>()(
  devtools(
    (set) => ({
      ...initialState,
      setFirebaseToken: (firebaseToken: any) => set(() => ({ firebaseToken })),
      clear: () =>
        set(() => ({
          ...initialState
        }))
    }),
    {
      name: 'firebase-store'
    }
  )
);
