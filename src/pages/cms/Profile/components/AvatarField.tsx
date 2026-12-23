import { useRef, useState, type ChangeEvent } from "react";
import { Camera, Trash } from "lucide-react";

import BaseAvatar from "@/components/shared/atoms/BaseAvatar";
import BaseButton from "@/components/shared/atoms/BaseButton";
import UIImageCropper from "@/components/shared/molecules/UIImageCropper";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { useRemoveAvatar, useUpdateAvatar } from "@/hooks/api/profile";
import type { AuthUser } from "@/types/auth.types";

const MAX_SIZE_MB = 5;
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Cukup tajam untuk layar retina, dan tetap ringan. */
const OUTPUT_SIZE = { width: 320, height: 320 };

const AvatarField = ({ user }: { user: AuthUser }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>();
  const { mutateAsync: upload } = useUpdateAvatar();
  const { mutate: remove, isPending: isRemoving } = useRemoveAvatar();

  const chooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    // Dikosongkan supaya file yang sama bisa dipilih lagi
    event.target.value = "";
    if (!selected) return;

    if (!ACCEPTED_TYPES.includes(selected.type)) return setError("Choose a JPG, PNG, or WebP image.");
    if (selected.size > MAX_SIZE_MB * 1024 * 1024) return setError(`The image must be smaller than ${MAX_SIZE_MB} MB.`);
    setError(undefined);
    setFile(selected);
  };

  const save = async (image: Blob) => {
    try {
      await upload(new File([image], "avatar.jpg", { type: image.type }));
      setFile(null);
    } catch {
      // Pesannya sudah tampil sebagai toast. Dialog tetap terbuka supaya bisa dicoba lagi.
    }
  };

  return (
    <div className="mb-6 flex items-center gap-5">
      <BaseAvatar name={user.name} src={user.avatar_url ?? undefined} size="xl" />
      <div>
        <div className="flex flex-wrap gap-2">
          <BaseButton size="sm" variant="outline" leftIcon={<Camera />} onClick={() => inputRef.current?.click()}>
            {user.avatar_url ? "Change photo" : "Upload photo"}
          </BaseButton>
          {user.avatar_url && (
            <BaseButton
              size="sm"
              variant="ghost"
              colorPalette="red"
              leftIcon={<Trash />}
              isLoading={isRemoving}
              onClick={() => remove()}
            >
              Remove
            </BaseButton>
          )}
        </div>
        <p
          role={error ? "alert" : undefined}
          className={`mt-2 text-sm ${error ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"}`}
        >
          {error ?? `JPG, PNG, or WebP, up to ${MAX_SIZE_MB} MB.`}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          aria-label="Profile photo"
          className="hidden"
          onChange={chooseFile}
        />
      </div>

      <AppModal open={!!file} onOpenChange={(open) => !open && setFile(null)} title="Crop photo" closeOnInteractOutside={false}>
        {file && (
          <UIImageCropper
            src={file}
            aspectRatio={1}
            shape="circle"
            maxOutputSize={OUTPUT_SIZE}
            cropText="Save photo"
            cancelText="Cancel"
            onCrop={save}
            onCancel={() => setFile(null)}
          />
        )}
      </AppModal>
    </div>
  );
};

export default AvatarField;
