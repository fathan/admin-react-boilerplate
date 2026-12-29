import { useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";
import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useDeleteCategories, useCategoryDetail } from "@/hooks/api/categories";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { Category } from "@/types/category.types";
import { formatDate } from "@/utils/date.utils";

const CategoryDetail = ({ category }: { category: Category }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDeleteCategories();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <UIContentCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-xl font-semibold">{category.name}</h1>

        <div className="flex gap-2">
          {can("categories.update") && (
            <BaseButton
              variant="outline"
              leftIcon={<Edit />}
              onClick={() => navigate(`/categories/update/${category.id}`)}
            >
              Edit
            </BaseButton>
          )}
          {can("categories.delete") && (
            <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </BaseButton>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
        <CrudDetailItem label="Description" isWide>{category.description}</CrudDetailItem>
        <CrudDetailItem label="Active">
          <BaseBadge colorPalette={category.is_active ? "green" : "gray"}>{category.is_active ? "Yes" : "No"}</BaseBadge>
        </CrudDetailItem>
        <CrudDetailItem label="Created">{formatDate(category.created_at)}</CrudDetailItem>
      </dl>

      <CrudDeleteDialog
        items={[category]}
        getName={(item) => item.name}
        label={["category", "categories"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/categories/list", { replace: true })}
      />
    </UIContentCard>
  );
};

const CmsCategoriesDetail = () => {
  usePageTitle("Category Detail");

  const { id = "" } = useParams();

  return (
    <CrudLoader query={useCategoryDetail(id)} label="Category">
      {(category) => <CategoryDetail category={category} />}
    </CrudLoader>
  );
};

export default CmsCategoriesDetail;
