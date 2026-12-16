import { useBeforeUnload, useBlocker } from "react-router-dom";

import { AppDialog } from "@/components/shared/organisms/AppDialog";

export interface AppUnsavedChangesGuardProps {
  /** `true` selama ada perubahan yang belum disimpan. */
  when: boolean;
  title?: string;
  description?: string;
  leaveText?: string;
  stayText?: string;
}

/**
 * Organism: minta konfirmasi sebelum user meninggalkan form yang sudah diubah, baik pindah
 * halaman maupun menutup atau memuat ulang tab. Untuk tab, teksnya ditentukan browser.
 *
 *   <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />
 *
 * Sertakan `!isSubmitting`, supaya pindah halaman setelah berhasil menyimpan tidak ditahan.
 */
const AppUnsavedChangesGuard = ({
  when,
  title = "Leave without saving?",
  description = "The changes you made will be lost.",
  leaveText = "Leave",
  stayText = "Keep editing",
}: AppUnsavedChangesGuardProps) => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => when && currentLocation.pathname !== nextLocation.pathname
  );

  useBeforeUnload((event) => {
    if (when) event.preventDefault();
  });

  return (
    <AppDialog
      variant="warning"
      open={blocker.state === "blocked"}
      onOpenChange={(open) => {
        if (!open && blocker.state === "blocked") blocker.reset();
      }}
      title={title}
      description={description}
      confirmText={leaveText}
      cancelText={stayText}
      onConfirm={() => blocker.proceed?.()}
    />
  );
};

export default AppUnsavedChangesGuard;
