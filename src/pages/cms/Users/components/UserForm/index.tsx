import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BaseSelectInput } from "@/components/shared/atoms/BaseSelectInput";
import { BaseSwitchInput } from "@/components/shared/atoms/BaseSwitchInput";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import { useUserRole } from "@/hooks/shared/useUserRole";
import { useAuthStore } from "@/stores/authStore";
import { ROLE_LABELS, type Role } from "@/types/auth.types";
import type { CreateUserPayload, User } from "@/types/user.types";
import { getAssignableRoles } from "@/utils/access.utils";
import { setServerErrors } from "@/utils/form.utils";
import { createUserFormSchema, type UserFormValues } from "./formSchema";

/** `password` hanya kosong saat edit, yaitu ketika password lama tetap dipakai. */
export type UserFormPayload = Omit<CreateUserPayload, "password"> & { password?: string };

interface UserFormProps {
  /** User yang diedit. Kosong berarti membuat user baru. */
  user?: User;
  submitLabel: string;
  isSubmitting: boolean;
  /** Teruskan `onError` ke `mutate` supaya pesan validasi server tampil di field-nya. */
  onSubmit: (payload: UserFormPayload, onError: (error: unknown) => void) => void;
  onCancel: () => void;
}

const toRoleOption = (role: Role) => ({ label: ROLE_LABELS[role], value: role });

const EMPTY_VALUES: UserFormValues = { name: "", email: "", password: "", role: null, isActive: true };

const UserForm = ({ user, submitLabel, isSubmitting, onSubmit, onCancel }: UserFormProps) => {
  const isEdit = !!user;
  const userRole = useUserRole();
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isSelf = isEdit && user.id === currentUserId;

  const roleOptions = useMemo(() => getAssignableRoles(userRole).map(toRoleOption), [userRole]);
  const currentValues = useMemo(
    () =>
      user && {
        name: user.name,
        email: user.email,
        password: "",
        role: toRoleOption(user.role),
        isActive: user.status === "active",
      },
    [user]
  );

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(createUserFormSchema({ isEdit })),
    defaultValues: currentValues ?? EMPTY_VALUES,
    // Jika server mengirim data lebih baru, form ikut diperbarui tanpa menimpa yang sedang diketik.
    values: currentValues,
    resetOptions: { keepDirtyValues: true },
  });

  const submit = handleSubmit(({ name, email, password, role, isActive }) => {
    const payload: UserFormPayload = {
      name,
      email,
      role: role!.value,
      status: isActive ? "active" : "inactive",
      ...(password && { password }),
    };
    onSubmit(payload, (error) => setServerErrors(error, setError));
  });

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

      <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
        <UIFormField label="Name" isRequired error={errors.name?.message}>
          <BaseTextInput name="name" autoComplete="off" registration={register("name")} />
        </UIFormField>

        <UIFormField label="Email" isRequired error={errors.email?.message}>
          <BaseTextInput name="email" type="email" autoComplete="off" registration={register("email")} />
        </UIFormField>

        <UIFormField
          label="Password"
          isRequired={!isEdit}
          helperText={isEdit ? "Leave blank to keep the current password" : "At least 8 characters"}
          error={errors.password?.message}
        >
          <BasePasswordInput name="password" autoComplete="new-password" registration={register("password")} />
        </UIFormField>

        <UIFormField label="Role" isRequired error={errors.role?.message}>
          <BaseSelectInput name="role" control={control} options={roleOptions} placeholder="Select role" />
        </UIFormField>

        <UIFormField
          label="Status"
          helperText={isSelf ? "You cannot deactivate your own account" : "Inactive users cannot sign in"}
          error={errors.isActive?.message}
        >
          <BaseSwitchInput name="isActive" control={control} label="Active" disabled={isSelf} />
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

export default UserForm;
