import { useState } from "react";
import { Edit, Trash } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import CrudDeleteDialog from "@/components/fragments/Crud/CrudDeleteDialog";
import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";
import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useDeletePosts, usePostDetail } from "@/hooks/api/posts";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { Post } from "@/types/post.types";
import { formatDate } from "@/utils/date.utils";

const PostDetail = ({ post }: { post: Post }) => {
  const navigate = useNavigate();
  const { can } = usePermissions();
  const deleteMutation = useDeletePosts();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <UIContentCard>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="min-w-0 break-words text-xl font-semibold">{post.name}</h1>

        <div className="flex gap-2">
          {can("posts.update") && (
            <BaseButton
              variant="outline"
              leftIcon={<Edit />}
              onClick={() => navigate(`/posts/update/${post.id}`)}
            >
              Edit
            </BaseButton>
          )}
          {can("posts.delete") && (
            <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsDeleteOpen(true)}>
              Delete
            </BaseButton>
          )}
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
        <CrudDetailItem label="Description" isWide>{post.description}</CrudDetailItem>
        <CrudDetailItem label="Active">
          <BaseBadge colorPalette={post.is_active ? "green" : "gray"}>{post.is_active ? "Yes" : "No"}</BaseBadge>
        </CrudDetailItem>
        <CrudDetailItem label="Created">{formatDate(post.created_at)}</CrudDetailItem>
      </dl>

      <CrudDeleteDialog
        items={[post]}
        getName={(item) => item.name}
        label={["post", "posts"]}
        mutation={deleteMutation}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={() => navigate("/posts/list", { replace: true })}
      />
    </UIContentCard>
  );
};

const CmsPostsDetail = () => {
  usePageTitle("Post Detail");

  const { id = "" } = useParams();

  return (
    <CrudLoader query={usePostDetail(id)} label="Post">
      {(post) => <PostDetail post={post} />}
    </CrudLoader>
  );
};

export default CmsPostsDetail;
