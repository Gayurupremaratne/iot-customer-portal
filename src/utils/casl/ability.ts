// eslint-disable-next-line import/no-extraneous-dependencies
import { AbilityBuilder, createMongoAbility } from '@casl/ability';
import { User } from 'types/auth';
import { AdminPermissionId, Permission } from 'types/user-permissions';

/**
 * @param userPermissions contains details about logged in user permissions
 */
export const defineAbilitiesFor = (userPermissions: Permission[]) => {
  const { can, build } = new AbilityBuilder(createMongoAbility);

  userPermissions.forEach((userPermission) => {
    can(userPermission?.permission?.action as string, userPermission?.permission?.subject as string);
  });

  return build();
};

export const hasAdminPortalAccessPermission = (userPermissions?: User['permission']) => {
  return userPermissions?.some((permission) => permission.permissionId && permission.permissionId === AdminPermissionId.All);
};
