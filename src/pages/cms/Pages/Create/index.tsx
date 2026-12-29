import { useNavigate } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreatePage } from "@/hooks/api/pages";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import PageForm from "../components/PageForm";

const CmsPagesCreate = () => {
  usePageTitle("Add Page");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreatePage();
  const goToList = () => navigate("/pages/list");

  return (
    <UIContentCard>
      <PageForm
        submitLabel="Create page"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default CmsPagesCreate;
