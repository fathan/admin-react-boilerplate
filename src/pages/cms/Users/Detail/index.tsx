import { ReactNode, useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseButton from "@/components/shared/atoms/BaseButton";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { useUserPermissions } from "@/hooks/shared/useUserPermissions";
import type { User } from "@/types/user.types";
import { formatDate } from "@/utils/date.utils";
import DeleteUserDialog from "../components/DeleteUserDialog";
import { UserRoleBadge, UserStatusBadge } from "../components/UserBadges";
import UserLoader from "../components/UserLoader";

const DetailItem = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="mt-1 font-medium">{children}</dd>
  </div>
);

const UserDetail = ({ user }: { user: User }) => {
  const navigate = useNavigate();
  const { canEdit, canDelete } = useUserPermissions();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-dark-surface">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BaseAvatar name={user.name} size="xl" />
          <div>
            <h1 className="text-xl font-semibold">{user.name}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <BaseButton
            variant="outline"
            leftIcon={<Edit />}
            disabled={!canEdit(user)}
            onClick={() => navigate(`/users/update/${user.id}`)}
          >
            Edit
          </BaseButton>
          <BaseButton
            colorPalette="red"
            leftIcon={<Trash />}
            disabled={!canDelete(user)}
            onClick={() => setIsDeleteOpen(true)}
          >
            Delete
          </BaseButton>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
        <DetailItem label="Role">
          <UserRoleBadge role={user.role} />
        </DetailItem>
        <DetailItem label="Status">
          <UserStatusBadge status={user.status} />
        </DetailItem>
        <DetailItem label="Joined">{formatDate(user.join_date)}</DetailItem>
      </dl>

      <DeleteUserDialog
        users={[user]}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/users/list", { replace: true })}
      />
    </div>
  );
};

const CmsUsersDetail = () => {
  usePageTitle("User Detail");

  return <UserLoader>{(user) => <UserDetail user={user} />}</UserLoader>;
};

export default CmsUsersDetail;
