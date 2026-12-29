import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCategoryDetail, useUpdateCategory } from "@/hooks/api/categories";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import CategoryForm from "../components/CategoryForm";

const CmsCategoriesUpdate = () => {
  usePageTitle("Edit Category");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useCategoryDetail(id);
  const { mutate, isPending } = useUpdateCategory();
  const goToList = () => navigate("/categories/list");

  return (
    <CrudLoader query={query} label="Category">
      {(category) => (
        <UIContentCard>
          <CategoryForm
            category={category}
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

export default CmsCategoriesUpdate;
