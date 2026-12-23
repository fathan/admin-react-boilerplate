import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BasePasswordStrengthInput } from "@/components/shared/atoms/BasePasswordStrengthInput";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { useChangePassword } from "@/hooks/api/profile";
import { setServerErrors } from "@/utils/form.utils";

import { PASSWORD_RULES, passwordFormSchema, type PasswordFormValues } from "./formSchema";

const EMPTY_VALUES: PasswordFormValues = { current_password: "", password: "", password_confirmation: "" };

const LEVELS = [
  { label: "Weak", colorPalette: "red" as const },
  { label: "Fair", colorPalette: "orange" as const },
  { label: "Strong", colorPalette: "teal" as const },
  { label: "Very strong", colorPalette: "green" as const },
];

const PasswordForm = ({ email }: { email: string }) => {
  const { mutate, isPending } = useChangePassword();
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<PasswordFormValues>({ resolver: zodResolver(passwordFormSchema), defaultValues: EMPTY_VALUES });

  const submit = handleSubmit((values) =>
    mutate(values, {
      onSuccess: () => reset(EMPTY_VALUES),
      onError: (error) => setServerErrors(error, setError),
    })
  );

  return (
    <AppFormWrapper onSubmit={submit}>
      {/* Memberi tahu password manager akun mana yang passwordnya diganti */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />

      <UIFormField label="Current password" isRequired error={errors.current_password?.message}>
        <BasePasswordInput
          name="current_password"
          autoComplete="current-password"
          registration={register("current_password")}
        />
      </UIFormField>
      <UIFormField label="New password" isRequired error={errors.password?.message}>
        <BasePasswordStrengthInput
          name="password"
          control={control}
          rules={PASSWORD_RULES}
          levels={LEVELS}
          labels={{ meter: "Password strength", passed: "met", failed: "not met" }}
        />
      </UIFormField>
      <UIFormField label="Repeat new password" isRequired error={errors.password_confirmation?.message}>
        <BasePasswordInput
          name="password_confirmation"
          autoComplete="new-password"
          registration={register("password_confirmation")}
        />
      </UIFormField>

      <UIFormActions
        actions={[{ label: "Change password", type: "submit", isLoading: isPending, loadingText: "Saving..." }]}
      />
    </AppFormWrapper>
  );
};

export default PasswordForm;
