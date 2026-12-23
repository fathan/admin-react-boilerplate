import type { ReactNode } from "react";
import { SearchX } from "lucide-react";

import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import type { ApiError, ApiResponse } from "@/types/api.types";

interface CrudLoaderProps<T> {
  /** Hasil hook detail, mis. `useTagDetail(id)`. */
  query: { data?: ApiResponse<T>; error: unknown; isLoading: boolean; refetch: () => unknown };
  /** Nama datanya, mis. `"Tag"`. */
  label: string;
  children: (item: T) => ReactNode;
}

/** Tampilan loading, tidak ditemukan, dan gagal untuk halaman yang memuat satu data. */
function CrudLoader<T>({ query: { data, error, isLoading, refetch }, label, children }: CrudLoaderProps<T>) {
  if (isLoading) return <BaseLoaderSpiner centered label={`Loading ${label.toLowerCase()}...`} />;

  if ((error as Partial<ApiError> | null)?.status === 404) {
    return (
      <BaseEmptyData
        icon={SearchX}
        title={`${label} not found`}
        description="It may have been deleted, or the link is not correct."
      />
    );
  }

  if (!data) return <UIErrorState error={error} onRetry={() => void refetch()} />;

  return children(data.data);
}

export default CrudLoader;
