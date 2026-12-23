import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import AppUnsavedChangesGuard from "@/components/shared/organisms/AppUnsavedChangesGuard";
import { useUpdateProfile } from "@/hooks/api/profile";
import type { AuthUser } from "@/types/auth.types";
import { getRoleLabel } from "@/utils/access.utils";
import { setServerErrors } from "@/utils/form.utils";

import { profileFormSchema, type ProfileFormValues } from "./formSchema";

const ProfileForm = ({ user }: { user: AuthUser }) => {
  const { mutate, isPending } = useUpdateProfile();
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { name: user.name, email: user.email },
  });

  const submit = handleSubmit((values) =>
    mutate(values, {
      onSuccess: ({ data }) => reset({ name: data.name, email: data.email }),
      onError: (error) => setServerErrors(error, setError),
    })
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      <AppUnsavedChangesGuard when={isDirty && !isPending} />

      <UIFormField label="Name" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" autoComplete="name" registration={register("name")} />
      </UIFormField>
      <UIFormField label="Email" isRequired helperText="Used to sign in" error={errors.email?.message}>
        <BaseTextInput name="email" type="email" autoComplete="email" registration={register("email")} />
      </UIFormField>
      <p className="mb-4 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
        Role <BaseBadge colorPalette="blue">{getRoleLabel(user.role)}</BaseBadge>
      </p>

      <UIFormActions
        actions={[
          {
            label: "Reset",
            variant: "ghost",
            colorPalette: "gray",
            isDisabled: !isDirty || isPending,
            onClick: () => reset(),
          },
          { label: "Save profile", type: "submit", isDisabled: !isDirty, isLoading: isPending, loadingText: "Saving..." },
        ]}
      />
    </AppFormWrapper>
  );
};

export default ProfileForm;
