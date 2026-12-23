import { usePermissions } from "@/hooks/shared/usePermissions";
import { useAuthStore } from "@/stores/authStore";
import type { User } from "@/types/user.types";
import { canManageRole } from "@/utils/access.utils";

/**
 * Yang boleh dilakukan user yang login terhadap user lain. Hanya mengatur tampilan;
 * backend tetap wajib memeriksanya.
 */
export const useUserPermissions = () => {
  const { role, can } = usePermissions();
  const currentUserId = useAuthStore((state) => state.user?.id);

  const canEdit = (user: User) => can("users.update") && canManageRole(role, user.role);
  const canDelete = (user: User) => can("users.delete") && canManageRole(role, user.role) && user.id !== currentUserId;

  return { canEdit, canDelete };
};
