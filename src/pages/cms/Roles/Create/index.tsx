import { useNavigate, useSearchParams } from "react-router-dom";

import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { useCreateRole, useRoleDetail } from "@/hooks/api/roles";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import RoleForm from "../components/RoleForm";

/** `?from=5` mengisi form dengan salinan role itu. */
const CmsRolesCreate = () => {
  usePageTitle("Add Role");

  const navigate = useNavigate();
  const sourceId = useSearchParams()[0].get("from") ?? "";
  const { data: source, isLoading } = useRoleDetail(sourceId);
  const { mutate, isPending } = useCreateRole();
  const goToList = () => navigate("/roles/list");

  if (isLoading) return <BaseLoaderSpiner centered label="Loading role..." />;

  return (
    <UIContentCard>
      <RoleForm
        role={source && { ...source.data, label: `${source.data.label} copy` }}
        submitLabel="Create role"
        isSubmitting={isPending}
        onSubmit={(payload, onError) => mutate(payload, { onSuccess: goToList, onError })}
        onCancel={goToList}
      />
    </UIContentCard>
  );
};

export default CmsRolesCreate;
