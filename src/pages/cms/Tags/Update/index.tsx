import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useTagDetail, useUpdateTag } from "@/hooks/api/tags";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import TagForm from "../components/TagForm";

const CmsTagsUpdate = () => {
  usePageTitle("Edit Tag");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useTagDetail(id);
  const { mutate, isPending } = useUpdateTag();
  const goToList = () => navigate("/tags/list");

  return (
    <CrudLoader query={query} label="Tag">
      {(tag) => (
        <UIContentCard>
          <TagForm
            tag={tag}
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

export default CmsTagsUpdate;
