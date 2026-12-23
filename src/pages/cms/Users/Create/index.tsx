import { useNavigate } from "react-router-dom";

import { useCreateUser } from "@/hooks/api/users";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import type { CreateUserPayload } from "@/types/user.types";
import UserForm from "../components/UserForm";

const CmsUsersCreate = () => {
  usePageTitle("Add User");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreateUser();
  const goToList = () => navigate("/users/list");

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-dark-surface">
      <UserForm
        submitLabel="Create user"
        isSubmitting={isPending}
        onSubmit={(payload, onError) =>
          // Form mewajibkan password saat membuat user baru.
          mutate(payload as CreateUserPayload, { onSuccess: goToList, onError })
        }
        onCancel={goToList}
      />
    </div>
  );
};

export default CmsUsersCreate;
