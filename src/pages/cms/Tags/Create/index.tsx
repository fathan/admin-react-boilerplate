import { useNavigate } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreateTag } from "@/hooks/api/tags";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import TagForm from "../components/TagForm";

const CmsTagsCreate = () => {
  usePageTitle("Add Tag");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreateTag();
  const goToList = () => navigate("/tags/list");

  return (
    <UIContentCard>
      <TagForm
        submitLabel="Create tag"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default CmsTagsCreate;
