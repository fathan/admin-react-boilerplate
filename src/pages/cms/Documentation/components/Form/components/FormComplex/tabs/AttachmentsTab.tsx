import { useFormContext } from "react-hook-form";

import type { FormComplexValues } from "@/types/form-complex.types";

import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";
import UIFormField from "@/components/shared/molecules/UIFormField";

export default function AttachmentsTab() {
  const {
    control,
    formState: { errors },
  } = useFormContext<FormComplexValues>();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 pt-4">
      <UIFormField
        label="Foto"
        helperText="Maks. 3 file — JPG atau PNG"
        error={errors.attachments?.avatar?.message}
      >
        <BaseFileUpload
          name="attachments.avatar"
          control={control}
          multiple
          accept="image/*"
          showPreview
        />
      </UIFormField>

      <UIFormField
        label="Dokumen"
        helperText="Boleh lebih dari satu file — PDF"
        error={errors.attachments?.documents?.message}
      >
        <BaseFileUpload
          name="attachments.documents"
          control={control}
          multiple
          accept="application/pdf"
        />
      </UIFormField>
    </div>
  );
}
