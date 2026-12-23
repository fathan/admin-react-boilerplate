import { useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";
import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useDeleteTags, useTagDetail } from "@/hooks/api/tags";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { Tag } from "@/types/tag.types";
import { formatDate } from "@/utils/date.utils";

const TagDetail = ({ tag }: { tag: Tag }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDeleteTags();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <UIContentCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-xl font-semibold">{tag.name}</h1>

        <div className="flex gap-2">
          {can("tags.update") && (
            <BaseButton
              variant="outline"
              leftIcon={<Edit />}
              onClick={() => navigate(`/tags/update/${tag.id}`)}
            >
              Edit
            </BaseButton>
          )}
          {can("tags.delete") && (
            <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </BaseButton>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
        <CrudDetailItem label="Description" isWide>{tag.description}</CrudDetailItem>
        <CrudDetailItem label="Active">
          <BaseBadge colorPalette={tag.is_active ? "green" : "gray"}>{tag.is_active ? "Yes" : "No"}</BaseBadge>
        </CrudDetailItem>
        <CrudDetailItem label="Created">{formatDate(tag.created_at)}</CrudDetailItem>
      </dl>

      <CrudDeleteDialog
        items={[tag]}
        getName={(item) => item.name}
        label={["tag", "tags"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/tags/list", { replace: true })}
      />
    </UIContentCard>
  );
};

const CmsTagsDetail = () => {
  usePageTitle("Tag Detail");

  const { id = "" } = useParams();

  return (
    <CrudLoader query={useTagDetail(id)} label="Tag">
      {(tag) => <TagDetail tag={tag} />}
    </CrudLoader>
  );
};

export default CmsTagsDetail;
