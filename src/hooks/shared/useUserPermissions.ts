import { useUserRole } from "@/hooks/shared/useUserRole";
import { useAuthStore } from "@/stores/authStore";
import type { User } from "@/types/user.types";
import { canManageRole } from "@/utils/access.utils";

/**
 * Yang boleh dilakukan user yang login terhadap user lain. Hanya mengatur tampilan;
 * backend tetap wajib memeriksanya.
 */
export const useUserPermissions = () => {
  const userRole = useUserRole();
  const currentUserId = useAuthStore((state) => state.user?.id);

  const canEdit = (user: User) => canManageRole(userRole, user.role);
  const canDelete = (user: User) => canEdit(user) && user.id !== currentUserId;

  return { canEdit, canDelete };
};
