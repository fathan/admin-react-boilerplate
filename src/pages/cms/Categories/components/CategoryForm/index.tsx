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
import type { CreateCategoryPayload, Category } from "@/types/category.types";
import { setServerErrors } from "@/utils/form.utils";
import { categoryFormSchema, type CategoryFormValues } from "./formSchema";

interface CategoryFormProps {
  /** Data yang diedit. Kosong berarti membuat baru. */
  category?: Category;
  submitLabel: string;
  isSubmitting: boolean;
  /** Teruskan `onError` ke `mutate` supaya pesan validasi server tampil di field-nya. */
  onSubmit: (payload: CreateCategoryPayload, onError: (error: unknown) => void) => void;
  onCancel: () => void;
}

const EMPTY_VALUES: CategoryFormValues = {
  name: "",
  description: "",
  is_active: true,
};

const toFormValues = (category: Category): CategoryFormValues => ({
  name: category.name,
  description: category.description ?? "",
  is_active: category.is_active,
});

const toPayload = (values: CategoryFormValues): CreateCategoryPayload => ({
  name: values.name,
  description: values.description || null,
  is_active: values.is_active,
});

const CategoryForm = ({ category, submitLabel, isSubmitting, onSubmit, onCancel }: CategoryFormProps) => {
  const currentValues = useMemo(() => category && toFormValues(category), [category]);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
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

export default CategoryForm;
