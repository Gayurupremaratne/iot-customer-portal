import { User } from 'types/auth';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface IAuthState {
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  accessToken: string;
  setAccessToken: (accessToken: string) => void;
  idToken: string;
  setIdToken: (accessToken: string) => void;
  expiresIn: number;
  setAccessTokenExpiresIn: (expiresIn: number) => void;
  user?: User;
  setUser: (user: User) => void;
  userPermissionsFetched: boolean;
  setUserPermissionsFetched: (userPermissionFetched: boolean) => void;
  roles: any;
  setRoles: (roles: any) => void;
  site: string | null;
  setSite: (site: string | null) => void;
  clear: () => void;
}

const initialState = {
  isAuthenticated: false,
  accessToken: '',
  idToken: '',
  expiresIn: 0,
  user: undefined,
  userPermissionsFetched: false,
  roles: [],
  site: null
};

export const useAuthStore = create<IAuthState>()(
  devtools(
    persist(
      (set) => ({
        ...initialState,
        setIsAuthenticated: (isAuthenticated: boolean) => set(() => ({ isAuthenticated: isAuthenticated })),
        setAccessToken: (accessToken: string) => set(() => ({ accessToken: accessToken })),
        setIdToken: (idToken: string) => set(() => ({ idToken: idToken })),
        setAccessTokenExpiresIn: (expiresIn: number) => set(() => ({ expiresIn: expiresIn })),
        setUser: (user: User) =>
          set(() => ({
            user: user
          })),
        setUserPermissionsFetched: (userPermissionsFetched: boolean) => set(() => ({ userPermissionsFetched: userPermissionsFetched })),
        setRoles: (roles: any) => set(() => ({ roles: roles })),
        setSite: (site: string | null) => set(() => ({ site: site ?? null })),
        clear: () =>
          set(() => ({
            ...initialState
          }))
      }),
      {
        name: 'auth-storage',
        partialize: (state) => ({
          isAuthenticated: state.isAuthenticated
        })
      }
    )
  )
);
