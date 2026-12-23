import { useNavigate } from "react-router-dom";

import AccessDenied from "@/components/layouts/AccessDenied";
import { useUpdateUser } from "@/hooks/api/users";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { useUserRole } from "@/hooks/shared/useUserRole";
import { canManageRole } from "@/utils/access.utils";
import UserForm from "../components/UserForm";
import UserLoader from "../components/UserLoader";

const CmsUsersUpdate = () => {
  usePageTitle("Edit User");

  const navigate = useNavigate();
  const userRole = useUserRole();
  const { mutate, isPending } = useUpdateUser();
  const goToList = () => navigate("/users/list");

  return (
    <UserLoader>
      {(user) =>
        canManageRole(userRole, user.role) ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-dark-surface">
            <UserForm
              user={user}
              submitLabel="Save changes"
              isSubmitting={isPending}
              onSubmit={(payload, onError) =>
                mutate({ id: String(user.id), payload }, { onSuccess: goToList, onError })
              }
              onCancel={goToList}
            />
          </div>
        ) : (
          <AccessDenied />
        )
      }
    </UserLoader>
  );
};

export default CmsUsersUpdate;
