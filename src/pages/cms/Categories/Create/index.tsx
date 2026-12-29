import { useNavigate } from "react-router-dom";

import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreateCategory } from "@/hooks/api/categories";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import CategoryForm from "../components/CategoryForm";

const CmsCategoriesCreate = () => {
  usePageTitle("Add Category");

  const navigate = useNavigate();
  const { mutate, isPending } = useCreateCategory();
  const goToList = () => navigate("/categories/list");

  return (
    <UIContentCard>
      <CategoryForm
        submitLabel="Create category"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default CmsCategoriesCreate;
