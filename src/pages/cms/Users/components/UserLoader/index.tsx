import { ReactNode } from "react";
import { UserX } from "lucide-react";
import { useParams } from "react-router-dom";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import { useUserDetail } from "@/hooks/api/users";
import type { ApiError } from "@/types/api.types";
import type { User } from "@/types/user.types";

/** Muat user dari `:id` di URL, termasuk tampilan loading, tidak ditemukan, dan gagal. */
const UserLoader = ({ children }: { children: (user: User) => ReactNode }) => {
  const { id = "" } = useParams();
  const { data, error, isLoading, refetch } = useUserDetail(id);

  if (isLoading) return <BaseLoaderSpiner centered label="Loading user..." />;

  if ((error as Partial<ApiError> | null)?.status === 404) {
    return (
      <BaseEmptyData
        icon={UserX}
        title="User not found"
        description="This user may have been deleted, or the link is not correct."
      />
    );
  }

  if (!data) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return children(data.data);
};

export default UserLoader;
