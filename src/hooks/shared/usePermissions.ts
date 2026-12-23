import { useMemo } from "react";

import { useAuthStore } from "@/stores/authStore";
import { getAccess, type Access } from "@/utils/access.utils";

/**
 * Izin user yang sedang login:
 *
 *   const { can } = usePermissions();
 *   {can("tags.create") && <BaseButton>Add tag</BaseButton>}
 *
 * Hanya mengatur tampilan; backend tetap wajib memeriksanya di setiap endpoint.
 */
export const usePermissions = (): Access => {
  const user = useAuthStore((state) => state.user);
  return useMemo(() => getAccess(user), [user]);
};
