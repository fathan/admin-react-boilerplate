import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import type { Permission } from "@/config/permissions";
import { createCrudHooks } from "@/hooks/api/createCrudHooks";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { roleService } from "@/services/role.service";
import { canManageRole, getAssignableRoles, getRoleLabel } from "@/utils/access.utils";

export const {
  keys: roleKeys,
  useList: useRoles,
  useDetail: useRoleDetail,
  useCreate: useCreateRole,
  useUpdate: useUpdateRole,
  useRemove: useDeleteRoles,
} = createCrudHooks({ key: "roles", label: ["Role", "roles"], service: roleService });

/**
 * Role yang boleh diberikan user ini ke user lain. Role dengan izin yang tidak ia miliki sendiri tidak
 * ditawarkan, supaya tidak ada yang bisa menaikkan aksesnya lewat akun lain.
 */
export const useAssignableRoles = () => {
  const { role: userRole, can } = usePermissions();
  const { data } = useQuery({
    queryKey: [...roleKeys.all, "options"],
    queryFn: roleService.options,
    staleTime: 60_000,
  });

  return useMemo(() => {
    // Sementara memuat atau jika gagal, role bawaan tetap bisa dipilih
    const roles = data?.data ?? getAssignableRoles(userRole).map((name) => ({ name, label: getRoleLabel(name), permissions: [] }));
    return roles
      .filter(({ name, permissions }) => canManageRole(userRole, name) && can(permissions as Permission[]))
      .map(({ name, label }) => ({ value: name, label }));
  }, [data, userRole, can]);
};
