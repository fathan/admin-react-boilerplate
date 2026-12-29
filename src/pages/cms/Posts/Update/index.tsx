import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { usePostDetail, useUpdatePost } from "@/hooks/api/posts";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import PostForm from "../components/PostForm";

const CmsPostsUpdate = () => {
  usePageTitle("Edit Post");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = usePostDetail(id);
  const { mutate, isPending } = useUpdatePost();
  const goToList = () => navigate("/posts/list");

  return (
    <CrudLoader query={query} label="Post">
      {(post) => (
        <UIContentCard>
          <PostForm
            post={post}
            submitLabel="Save changes"
            isSubmitting={isPending}
            onSubmit={(payload, onError) => mutate({ id, payload }, { onSuccess: goToList, onError })}
            onCancel={goToList}
          />
        </UIContentCard>
      )}
    </CrudLoader>
  );
};

export default CmsPostsUpdate;
