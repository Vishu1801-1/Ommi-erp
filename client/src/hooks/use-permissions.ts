import { useMemo } from "react";
import { useAuth } from "./use-auth";
import {
  hasPermissionMultiRole,
  getVisibleSidebarGroupsMultiRole,
  canAccessRouteMultiRole,
  PRODUCTION_ROLES,
  type PermAction,
  type SidebarNavGroup,
  type RoleDept,
} from "@shared/permissions";

export function usePermissions() {
  const { user } = useAuth();
  const role = user?.role || "VIEWER";
  const department = user?.department || null;
  const roles: RoleDept[] = user?.roles && user.roles.length > 0
    ? user.roles
    : [{ role, department }];

  const visibleGroups: SidebarNavGroup[] = useMemo(
    () => getVisibleSidebarGroupsMultiRole(roles),
    [JSON.stringify(roles)]
  );

  const hasPermission = (module: string, action: PermAction): boolean => {
    return hasPermissionMultiRole(roles, module, action);
  };

  const canView = (route: string): boolean => {
    return canAccessRouteMultiRole(roles, route);
  };

  const isRole = (...checkRoles: string[]): boolean => {
    return roles.some((r) => checkRoles.includes(r.role));
  };

  const isProductionRole = roles.some((r) => PRODUCTION_ROLES.includes(r.role as any));

  const departments = roles
    .filter((r) => r.department)
    .map((r) => r.department!);

  const isMultiRole = roles.length > 1;

  return {
    role,
    department,
    roles,
    departments,
    isMultiRole,
    hasPermission,
    canView,
    isRole,
    isProductionRole,
    visibleGroups,
  };
}
