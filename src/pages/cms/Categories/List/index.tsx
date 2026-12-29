import { useState } from "react";
import { Edit, Plus, Trash } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import AppDataTable from "@/components/shared/organisms/AppDataTable";
import { useDeleteCategories, useCategories } from "@/hooks/api/categories";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { createColumns } from "@/types/createColumns";
import type { BulkAction, RowAction, ServerSideParams, TableFilter } from "@/types/datatable.types";
import type { Category } from "@/types/category.types";
import { formatDate } from "@/utils/date.utils";

const columns = createColumns<Category>({
  id: { header: "ID", size: 44 },
  name: {
    header: "Name",
    cell: ({ row: { original: category } }) => (
      <Link to={`/categories/detail/${category.id}`} className="font-medium hover:text-digital-blue-500 hover:underline">
        {category.name}
      </Link>
    ),
  },
  is_active: {
    header: "Active",
    size: 100,
    cell: ({ row: { original: category } }) => (
      <BaseBadge colorPalette={category.is_active ? "green" : "gray"}>{category.is_active ? "Yes" : "No"}</BaseBadge>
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

const CmsCategoriesList = () => {
  usePageTitle("Categories");

  const navigate = useNavigate();
  const { can } = usePermissions();
  const [deletion, setDeletion] = useState<{ items: Category[]; onDeleted?: () => void }>({ items: [] });
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [params, setParams] = useState<ServerSideParams>({ page: 1, pageSize: 10, search: "", sorting: [] });

  const { data, error, isFetching, refetch } = useCategories(params);
  const deleteMutation = useDeleteCategories();

  const askToDelete = (items: Category[], onDeleted?: () => void) => {
    setDeletion({ items, onDeleted });
    setIsDeleteOpen(true);
  };

  const rowActions: RowAction<Category>[] = [
    {
      label: "Edit",
      icon: <Edit className="h-3.5 w-3.5" />,
      colorPalette: "yellow",
      isHidden: () => !can("categories.update"),
      onClick: ({ id }) => navigate(`/categories/update/${id}`),
    },
    {
      label: "Delete",
      icon: <Trash className="h-3.5 w-3.5" />,
      colorPalette: "red",
      isHidden: () => !can("categories.delete"),
      onClick: (category) => askToDelete([category]),
    },
  ];

  const bulkActions: BulkAction<Category>[] = can("categories.delete")
    ? [{ label: "Delete", icon: <Trash />, colorPalette: "red", onClick: askToDelete }]
    : [];

  return (
    <UIContentCard>
      <AppDataTable<Category>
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
          can("categories.create") && (
            <BaseButton colorPalette="primary" leftIcon={<Plus />} onClick={() => navigate("/categories/create")}>
              Add category
            </BaseButton>
          )
        }
      />

      <CrudDeleteDialog
        items={deletion.items}
        getName={(category) => category.name}
        label={["category", "categories"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={deletion.onDeleted}
      />
    </UIContentCard>
  );
};

export default CmsCategoriesList;
