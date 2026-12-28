import { useState } from "react";
import { Edit, Plus, Trash } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { useDeleteTags, useTags } from "@/hooks/api/tags";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { createColumns } from "@/types/createColumns";
import type { BulkAction, RowAction, ServerSideParams, TableFilter } from "@/types/datatable.types";
import type { Tag } from "@/types/tag.types";
import { formatDate } from "@/utils/date.utils";

const columns = createColumns<Tag>({
  id: { header: "ID", size: 44 },
  name: {
    header: "Name",
    cell: ({ row: { original: tag } }) => (
      <Link to={`/tags/detail/${tag.id}`} className="font-medium hover:text-digital-blue-500 hover:underline">
        {tag.name}
      </Link>
    ),
  },
  is_active: {
    header: "Active",
    size: 100,
    cell: ({ row: { original: tag } }) => (
      <BaseBadge colorPalette={tag.is_active ? "green" : "gray"}>{tag.is_active ? "Yes" : "No"}</BaseBadge>
    ),
  },
  created_at: { header: "Created", size: 110, format: (value) => formatDate(value) },
});

const filters: TableFilter[] = [
  {
    key: "is_active",
    label: "Active",
    type: "select",
    options: [
      { label: "Yes", value: "1" },
      { label: "No", value: "0" },
    ],
  },
  { key: "created_at", label: "Created", type: "dateRange" },
];

const CmsTagsList = () => {
  usePageTitle("Tags");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const [deletion, setDeletion] = useState<{ items: Tag[]; onDeleted?: () => void }>({ items: [] });
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });

  const { data, error, isFetching, refetch } = useTags(params);
  const deleteMutation = useDeleteTags();

  const askToDelete = (items: Tag[], onDeleted?: () => void) => {
    setDeletion({ items, onDeleted });
    setIsDeleteOpen(true);
  };

  const rowActions: RowAction<Tag>[] = [
    {
      label: "Edit",
      icon: <Edit className="h-3.5 w-3.5" />,
      colorPalette: "yellow",
      isHidden: () => !can("tags.update"),
      onClick: ({ id }) => navigate(`/tags/update/${id}`),
    },
    {
      label: "Delete",
      icon: <Trash className="h-3.5 w-3.5" />,
      colorPalette: "red",
      isHidden: () => !can("tags.delete"),
      onClick: (tag) => askToDelete([tag]),
    },
  ];

  const bulkActions: BulkAction<Tag>[] = can("tags.delete")
    ? [{ label: "Delete", icon: <Trash />, colorPalette: "red", onClick: askToDelete }]
    : [];

  return (
    <UIContentCard>
      <AppDataTable<Tag>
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
        searchPlaceholder="Search name..."
        filters={filters}
        sortable
        pagination
        defaultPageSize={10}
        pageSizeOptions={[10, 25, 50]}
        columnToggle
        exportCsv
        exportPdf
        rowActions={rowActions}
        bulkActions={bulkActions}
        highlightOnHover
        rightToolbarContent={
          can("tags.create") && (
            <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/tags/create")}>
              Add tag
            </BaseButton>
          )
        }
      />

      <CrudDeleteDialog
        items={deletion.items}
        getName={(tag) => tag.name}
        label={["tag", "tags"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={deletion.onDeleted}
      />
    </UIContentCard>
  );
};

export default CmsTagsList;
