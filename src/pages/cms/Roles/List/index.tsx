import { useState } from "react";
import { Copy, Edit, Plus, Trash, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseIconButton from "@/components/shared/atoms/BaseIconButton";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";
import { ALL_PERMISSIONS, PERMISSION_MODULES } from "@/config/permissions";
import { useDeleteRoles, useRoles } from "@/hooks/api/roles";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { RoleItem } from "@/types/role.types";

/** Jumlah role biasanya sedikit, jadi semuanya ditampilkan sekaligus. */
const PARAMS = { page: 1, pageSize: 100, search: "", sorting: [] };

/** Mis. "Posts, Tags, Media". */
const getModuleNames = (permissions: string[]) =>
  PERMISSION_MODULES.filter(({ key }) => permissions.some((permission) => permission.startsWith(`${key}.`)))
    .map(({ label }) => label)
    .join(", ");

const RoleCard = ({ role, onDelete }: { role: RoleItem; onDelete: () => void }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const isSuperadmin = role.name === "superadmin";
  const count = isSuperadmin ? ALL_PERMISSIONS.length : role.permissions.length;
  const deleteReason = role.users_count > 0 ? "Move its users to another role first" : undefined;

  return (
    <article className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-dark-surface">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-semibold">{role.label}</h2>
        {role.is_system && <BaseBadge>System</BaseBadge>}
      </div>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{role.description ?? "No description"}</p>

      <dl className="mt-4 flex flex-1 flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <dt className="sr-only">Users</dt>
          <Users aria-hidden="true" className="h-4 w-4 shrink-0" />
          <dd>{role.users_count === 1 ? "1 user" : `${role.users_count} users`}</dd>
        </div>
        <div>
          <dt className="font-medium">
            {count} of {ALL_PERMISSIONS.length} permissions
          </dt>
          <dd className="mt-0.5 text-gray-600 dark:text-gray-400">
            {isSuperadmin ? "Everything, always" : getModuleNames(role.permissions) || "None"}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center gap-2 border-t border-gray-200 pt-4 dark:border-white/10">
        {can("roles.update") && !isSuperadmin && (
          <BaseButton size="sm" variant="outline" leftIcon={<Edit />} onClick={() => navigate(`/roles/update/${role.id}`)}>
            Edit
          </BaseButton>
        )}
        {can("roles.create") && (
          <BaseIconButton
            size="sm"
            variant="ghost"
            ariaLabel={`Duplicate ${role.label}`}
            title="Duplicate"
            icon={<Copy />}
            onClick={() => navigate(`/roles/create?from=${role.id}`)}
          />
        )}
        {can("roles.delete") && !role.is_system && (
          <BaseIconButton
            size="sm"
            variant="ghost"
            colorPalette="red"
            className="ml-auto"
            ariaLabel={`Delete ${role.label}`}
            title={deleteReason ?? "Delete"}
            icon={<Trash />}
            isDisabled={!!deleteReason}
            onClick={onDelete}
          />
        )}
      </div>
    </article>
  );
};

const CmsRolesList = () => {
  usePageTitle("Roles & Permissions");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const [deletion, setDeletion] = useState<RoleItem[]>([]);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { data, error, isLoading, refetch } = useRoles(PARAMS);
  const deleteMutation = useDeleteRoles();

  if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-600 dark:text-gray-400">A role decides which pages and buttons a user can use.</p>
        {can("roles.create") && (
          <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/roles/create")}>
            Add role
          </BaseButton>
        )}
      </div>

      <UISkeletonLayout variant="card" count={6} isLoading={isLoading} delay={150} label="Loading roles">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data?.data.data.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              onDelete={() => {
                setDeletion([role]);
                setIsDeleteOpen(true);
              }}
            />
          ))}
        </div>
      </UISkeletonLayout>

      <CrudDeleteDialog
        items={deletion}
        getName={(role) => role.label}
        label={["role", "roles"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
      />
    </div>
  );
};

export default CmsRolesList;
