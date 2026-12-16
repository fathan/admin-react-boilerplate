import { AlertTriangle } from "lucide-react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import { getErrorMessage } from "@/utils/error.utils";

export interface UIErrorStateProps {
  title?: string;
  /** Error dari React Query / API. Pesannya ditampilkan sebagai keterangan. */
  error: unknown;
  /** Jika diisi, tombol coba lagi ditampilkan. */
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * Molecule: tampilan saat data gagal dimuat, supaya tidak disangka data kosong.
 */
const UIErrorState = ({
  title = "Failed to load data",
  error,
  onRetry,
  retryLabel = "Try again",
}: UIErrorStateProps) => (
  <BaseEmptyData
    icon={AlertTriangle}
    title={title}
    description={getErrorMessage(error)}
    action={
      onRetry && (
        <BaseButton variant="outline" size="sm" onClick={onRetry}>
          {retryLabel}
        </BaseButton>
      )
    }
  />
);

export default UIErrorState;
