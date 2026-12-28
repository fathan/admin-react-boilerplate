import { useState } from "react";
import { Edit, Plus, Trash, Upload, UserCheck, UserX } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { useBulkUpdateUsers, useUsers } from "@/hooks/api/users";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUserPermissions } from "@/hooks/shared/useUserPermissions";
import { createColumns } from "@/types/createColumns";
import { ROLE_LABELS, ROLES } from "@/types/auth.types";
import { BulkAction, RowAction, ServerSideParams, TableFilter } from "@/types/datatable.types";
import { User } from "@/types/user.types";
import { formatDate } from "@/utils/date.utils";
import DeleteUserDialog from "../components/DeleteUserDialog";
import ImportUsersDialog from "../components/ImportUsersDialog";
import { UserRoleBadge, UserStatusBadge } from "../components/UserBadges";

// ─── Columns ──────────────────────────────────────────────────────────────────

const columns = createColumns<User>({
  id: { header: "ID", size: 44 },
  name: {
    header: "Name",
    cell: ({ row: { original: user } }) => (
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
          {user.name.charAt(0)}
        </div>
        <Link to={`/users/detail/${user.id}`} className="font-medium hover:text-digital-blue-500 hover:underline">
          {user.name}
        </Link>
      </div>
    ),
  },
  email: { header: "Email" },
  role: { header: "Role", size: 110, cell: ({ row }) => <UserRoleBadge role={row.original.role} /> },
  status: { header: "Status", size: 90, cell: ({ row }) => <UserStatusBadge status={row.original.status} /> },
  join_date: { header: "Joined", size: 110, cell: ({ row }) => formatDate(row.original.join_date) },
});

// ─── Filters ──────────────────────────────────────────────────────────────────

const filters: TableFilter[] = [
  {
    key: "role",
    label: "Role",
    type: "select",
    options: ROLES.map((role) => ({ label: ROLE_LABELS[role], value: role })),
  },
  {
    key: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Active", value: "active" },
      { label: "Inactive", value: "inactive" },
    ],
  },
  { key: "join_date", label: "Joined", type: "dateRange" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CmsUsersList() {
  usePageTitle("Users");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const { canEdit, canDelete } = useUserPermissions();
  const [deletion, setDeletion] = useState<{ users: User[]; onDeleted?: () => void }>({ users: [] });
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [params, setParams] = useState<ServerSideParams>({
    page: 1,
    pageSize: 10,
    search: "",
    sorting: [],
  });

  const { data, error, isFetching, refetch } = useUsers(params);
  const { mutate: updateUsers } = useBulkUpdateUsers();

  const askToDelete = (users: User[], onDeleted?: () => void) => {
    setDeletion({ users, onDeleted });
    setIsDeleteOpen(true);
  };

  const setStatus = (status: User["status"]) => (users: User[], clearSelection: () => void) =>
    updateUsers({ users, payload: { status } }, { onSuccess: clearSelection });

  const bulkActions: BulkAction<User>[] = [
    ...(can("users.update")
      ? [
          { label: "Activate", icon: <UserCheck />, onClick: setStatus("active") },
          { label: "Deactivate", icon: <UserX />, onClick: setStatus("inactive") },
        ]
      : []),
    ...(can("users.delete") ? [{ label: "Delete", icon: <Trash />, colorPalette: "red", onClick: askToDelete }] : []),
  ];

  const rowActions: RowAction<User>[] = [
    {
      label: "Edit",
      icon: <Edit size={14} strokeWidth={2} className="w-3.5 h-3.5" />,
      colorPalette: "yellow",
      isHidden: () => !can("users.update"),
      isDisabled: (user) => !canEdit(user),
      onClick: (user) => navigate(`/users/update/${user.id}`),
    },
    {
      label: "Delete",
      icon: <Trash size={14} strokeWidth={2} className="w-3.5 h-3.5" />,
      colorPalette: "red",
      isHidden: () => !can("users.delete"),
      isDisabled: (user) => !canDelete(user),
      onClick: (user) => askToDelete([user]),
    },
  ];

  return (
    <UIContentCard>
      <AppDataTable<User>
        data={data?.data.data ?? []}
        totalRows={data?.data.meta.total ?? 0}
        loading={isFetching}
        error={error}
        onRetry={() => void refetch()}
        columns={columns}
        rowKey="id"
        serverSide
        onParamsChange={setParams}
        searchable
        searchPlaceholder="Search name or email..."
        filters={filters}
        sortable
        pagination
        defaultPageSize={10}
        pageSizeOptions={[10, 25, 50]}
        columnToggle
        exportCsv
        exportPdf
        columnPinning
        rowActions={rowActions}
        bulkActions={bulkActions}
        // Akun sendiri dan role yang lebih tinggi tidak boleh ikut aksi massal
        isRowSelectable={canDelete}
        highlightOnHover
        rightToolbarContent={
          can("users.create") && <>
            <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/users/create")}>
              Add user
            </BaseButton>
            <BaseButton variant="outline" leftIcon={<Upload />} onClick={() => setIsImportOpen(true)}>
              Import
            </BaseButton>
          </>
        }
      />

      <DeleteUserDialog
        users={deletion.users}
        onDeleted={deletion.onDeleted}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
      />
      <ImportUsersDialog open={isImportOpen} onOpenChange={setIsImportOpen} />
    </UIContentCard>
  );
}
