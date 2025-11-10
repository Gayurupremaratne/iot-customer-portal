import { Can } from '@casl/react';
import { ReactNode } from 'react';
import { useAuthStore } from 'store/auth';
import { useUserAbilityStore } from 'store/permissions';
import { Subjects, Actions } from 'types/user-permissions';
import Error403Page from 'views/maintenance/Error403';

interface Props {
  a: Subjects;
  I: Actions;
  isForbidden?: boolean;
  children: ReactNode;
}

const CustomCan = ({ a, I, isForbidden = false, children }: Props) => {
  //CASL - Get user abilities
  const userAbilityState = useUserAbilityStore((state) => state.abilities);
  const { userPermissionsFetched } = useAuthStore.getState();

  return (
    <>
      {userPermissionsFetched && (
        <>
          {isForbidden && (
            <Can a={a} ability={userAbilityState} I={I} not>
              <Error403Page />
            </Can>
          )}
          <Can a={a} ability={userAbilityState} I={I}>
            {children}
          </Can>
        </>
      )}
    </>
  );
};

export default CustomCan;
