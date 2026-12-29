import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { usePageDetail, useUpdatePage } from "@/hooks/api/pages";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import PageForm from "../components/PageForm";

const CmsPagesUpdate = () => {
  usePageTitle("Edit Page");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = usePageDetail(id);
  const { mutate, isPending } = useUpdatePage();
  const goToList = () => navigate("/pages/list");

  return (
    <CrudLoader query={query} label="Page">
      {(page) => (
        <UIContentCard>
          <PageForm
            page={page}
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

export default CmsPagesUpdate;
