import { useNavigate, useParams } from "react-router-dom";

import CrudLoader from "@/components/fragments/Crud/CrudLoader";
import AccessDenied from "@/components/layouts/AccessDenied";
import UIContentCard from "@/components/shared/molecules/UIContentCard";
import { profileKeys } from "@/hooks/api/profile";
import { useRoleDetail, useUpdateRole } from "@/hooks/api/roles";
import { usePageTitle } from "@/hooks/shared/usePageTitle";
import { queryClient } from "@/lib/queryClient";
import RoleForm from "../components/RoleForm";

const CmsRolesUpdate = () => {
  usePageTitle("Edit Role");

  const { id = "" } = useParams();
  const navigate = useNavigate();
  const query = useRoleDetail(id);
  const { mutate, isPending } = useUpdateRole();
  const goToList = () => navigate("/roles/list");

  return (
    <CrudLoader query={query} label="Role">
      {(role) =>
        // Superadmin selalu punya semua izin
        role.name === "superadmin" ? (
          <AccessDenied />
        ) : (
          <UIContentCard>
            <RoleForm
              role={role}
              submitLabel="Save changes"
              isSubmitting={isPending}
              onSubmit={(payload, onError) =>
                mutate(
                  { id, payload },
                  {
                    onSuccess: () => {
                      // Role yang diubah bisa jadi milik user ini sendiri
                      void queryClient.invalidateQueries({ queryKey: profileKeys.all });
                      goToList();
                    },
                    onError,
                  }
                )
              }
              onCancel={goToList}
            />
          </UIContentCard>
        )
      }
    </CrudLoader>
  );
};

export default CmsRolesUpdate;
