import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { BaseTextArea } from "@/components/shared/atoms/BaseTextarea";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import AppPermissionMatrix from "@/components/shared/organisms/AppPermissionMatrix";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import { ACTION_LABELS, PERMISSION_MODULES, type Permission } from "@/config/permissions";
import { usePermissions } from "@/hooks/shared/usePermissions";
import type { CreateRolePayload, RoleItem } from "@/types/role.types";
import { setServerErrors } from "@/utils/form.utils";

const roleFormSchema = z.object({
  label: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  description: z.string().trim().max(255, "Description is too long"),
  permissions: z.array(z.string()).min(1, "Choose at least one permission"),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

interface RoleFormProps {
  /** Role yang diedit, atau yang disalin. */
  role?: Pick<RoleItem, "label" | "description" | "permissions">;
  submitLabel: string;
  isSubmitting: boolean;
  onSubmit: (payload: CreateRolePayload, onError: (error: unknown) => void) => void;
  onCancel: () => void;
}

const RoleForm = ({ role, submitLabel, isSubmitting, onSubmit, onCancel }: RoleFormProps) => {
  const { can } = usePermissions();
  const currentValues = useMemo<RoleFormValues>(
    () => ({ label: role?.label ?? "", description: role?.description ?? "", permissions: role?.permissions ?? [] }),
    [role]
  );
  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isDirty },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: currentValues,
    values: currentValues,
    resetOptions: { keepDirtyValues: true },
  });
  const count = watch("permissions").length;

  const submit = handleSubmit(({ label, description, permissions }) =>
    onSubmit({ label, description: description || null, permissions }, (error) => setServerErrors(error, setError))
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        <UIFormField label="Name" isRequired error={errors.label?.message}>
          <BaseTextInput name="label" autoComplete="off" placeholder="e.g. Cashier" registration={register("label")} />
        </UIFormField>
        <UIFormField label="Description" error={errors.description?.message} className="md:col-span-2">
          <BaseTextArea name="description" rows={2} registration={register("description")} />
        </UIFormField>
      </div>

      <div className="mb-3 mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Permissions</h2>
        <p role="status" className="text-sm text-gray-600 dark:text-gray-400">{count} selected</p>
      </div>
      <Controller
        name="permissions"
        control={control}
        render={({ field }) => (
          <AppPermissionMatrix
            modules={PERMISSION_MODULES}
            value={field.value}
            onChange={field.onChange}
            // Tidak ada yang boleh memberikan izin yang tidak ia miliki sendiri
            canGrant={(permission) => can(permission as Permission)}
            actionLabels={ACTION_LABELS}
            labels={{ caption: "Permissions", module: "Module", all: "All" }}
          />
        )}
      />
      {errors.permissions?.message && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors.permissions.message}</p>
      )}

      <UIFormActions
        className="mt-6"
        actions={[
          { label: "Cancel", variant: "ghost", colorPalette: "gray", isDisabled: isSubmitting, onClick: onCancel },
          { label: submitLabel, type: "submit", isLoading: isSubmitting, loadingText: "Saving..." },
        ]}
      />
    </AppFormWrapper>
  );
};

export default RoleForm;
