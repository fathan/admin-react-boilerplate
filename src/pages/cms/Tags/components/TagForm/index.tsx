import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import type { CreateTagPayload, Tag } from "@/types/tag.types";
import { setServerErrors } from "@/utils/form.utils";
import { tagFormSchema, type TagFormValues } from "./formSchema";

interface TagFormProps {
  /** Data yang diedit. Kosong berarti membuat baru. */
  tag?: Tag;
  submitLabel: string;
  isSubmitting: boolean;
  /** Teruskan `onError` ke `mutate` supaya pesan validasi server tampil di field-nya. */
  onSubmit: (payload: CreateTagPayload, onError: (error: unknown) => void) => void;
  onCancel: () => void;
}

const EMPTY_VALUES: TagFormValues = {
  name: "",
  description: "",
  is_active: true,
};

const toFormValues = (tag: Tag): TagFormValues => ({
  name: tag.name,
  description: tag.description ?? "",
  is_active: tag.is_active,
});

const toPayload = (values: TagFormValues): CreateTagPayload => ({
  name: values.name,
  description: values.description || null,
  is_active: values.is_active,
});

const TagForm = ({ tag, submitLabel, isSubmitting, onSubmit, onCancel }: TagFormProps) => {
  const currentValues = useMemo(() => tag && toFormValues(tag), [tag]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<TagFormValues>({
    resolver: zodResolver(tagFormSchema),
    defaultValues: currentValues ?? EMPTY_VALUES,
    // Jika server mengirim data lebih baru, form ikut diperbarui tanpa menimpa yang sedang diketik.
    values: currentValues,
    resetOptions: { keepDirtyValues: true },
  });

  const submit = handleSubmit((values) =>
    onSubmit(toPayload(values), (error) => setServerErrors(error, setError))
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        <UIFormField label="Name" isRequired error={errors.name?.message}>
          <BaseTextInput name="name" autoComplete="off" registration={register("name")} />
        </UIFormField>

        <UIFormField label="Description" error={errors.description?.message} className="md:col-span-2">
          <BaseTextArea name="description" rows={4} registration={register("description")} />
        </UIFormField>

        <UIFormField label="Active" error={errors.is_active?.message}>
          <BaseSwitchInput name="is_active" control={control} label="Yes" />
        </UIFormField>
      </div>

      <UIFormActions
        actions={[
          { label: "Cancel", variant: "ghost", colorPalette: "gray", isDisabled: isSubmitting, onClick: onCancel },
          { label: submitLabel, type: "submit", isLoading: isSubmitting, loadingText: "Saving..." },
        ]}
      />
    </AppFormWrapper>
  );
};

export default TagForm;
