import { useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";
import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useDeletePages, usePageDetail } from "@/hooks/api/pages";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { Page } from "@/types/page.types";
import { formatDate } from "@/utils/date.utils";

const PageDetail = ({ page }: { page: Page }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDeletePages();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <UIContentCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-xl font-semibold">{page.name}</h1>

        <div className="flex gap-2">
          {can("pages.update") && (
            <BaseButton
              variant="outline"
              leftIcon={<Edit />}
              onClick={() => navigate(`/pages/update/${page.id}`)}
            >
              Edit
            </BaseButton>
          )}
          {can("pages.delete") && (
            <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </BaseButton>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
        <CrudDetailItem label="Description" isWide>{page.description}</CrudDetailItem>
        <CrudDetailItem label="Active">
          <BaseBadge colorPalette={page.is_active ? "green" : "gray"}>{page.is_active ? "Yes" : "No"}</BaseBadge>
        </CrudDetailItem>
        <CrudDetailItem label="Created">{formatDate(page.created_at)}</CrudDetailItem>
      </dl>

      <CrudDeleteDialog
        items={[page]}
        getName={(item) => item.name}
        label={["page", "pages"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/pages/list", { replace: true })}
      />
    </UIContentCard>
  );
};

const CmsPagesDetail = () => {
  usePageTitle("Page Detail");

  const { id = "" } = useParams();

  return (
    <CrudLoader query={usePageDetail(id)} label="Page">
      {(page) => <PageDetail page={page} />}
    </CrudLoader>
  );
};

export default CmsPagesDetail;
