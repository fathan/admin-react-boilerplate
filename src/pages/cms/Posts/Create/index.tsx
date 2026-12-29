import { useNavigate } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreatePost } from "@/hooks/api/posts";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import PostForm from "../components/PostForm";

const CmsPostsCreate = () => {
  usePageTitle("Add Post");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreatePost();
  const goToList = () => navigate("/posts/list");

  return (
    <UIContentCard>
      <PostForm
        submitLabel="Create post"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default CmsPostsCreate;
