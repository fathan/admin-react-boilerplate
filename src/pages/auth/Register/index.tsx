import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BasePasswordStrengthInput } from "@/components/shared/atoms/BasePasswordStrengthInput";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { toaster } from "@/components/ui/toaster";
import { useRegister } from "@/hooks/api/auth";
import { AuthCard, glassInputProps } from "@/pages/auth/Shared/AuthCard";
import { AuthLink } from "@/pages/auth/Shared/AuthLink";
import type { ApiError } from "@/types/api.types";
import { getErrorMessage } from "@/utils/error.utils";

import { formSchema, type FormSchemaType } from "./formSchema";

const DEFAULT_VALUES: FormSchemaType = { name: "", email: "", password: "", password_confirmation: "" };

export default function Register() {
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormSchemaType>({ resolver: zodResolver(formSchema), defaultValues: DEFAULT_VALUES });

  const registerMutation = useRegister({
    onSuccess: () => {
      toaster.create({ title: "Akun berhasil dibuat. Silakan masuk.", type: "success" });
      navigate("../login");
    },
    onError: (error) => {
      // Error validasi tampil di fieldnya, selain itu tampil sebagai toast.
      const fieldErrors = Object.entries((error as ApiError).errors ?? {}).filter(([field]) => field in DEFAULT_VALUES);
      if (!fieldErrors.length) {
        toaster.create({ title: getErrorMessage(error), type: "error" });
        return;
      }
      fieldErrors.forEach(([field, messages], index) =>
        setError(
          field as keyof FormSchemaType,
          { type: "server", message: messages[0] },
          { shouldFocus: index === 0 }
        )
      );
    },
  });

  return (
    <AuthCard title="Buat akun" description="Isi data berikut untuk mulai memakai CMS.">
      <AppFormWrapper
        onSubmit={handleSubmit((values) => registerMutation.mutate(values))}
        className="flex flex-col gap-5"
      >
        <UIFormField label="Nama" isRequired error={errors.name?.message} className="!mb-0">
          <BaseTextInput
            name="name"
            autoComplete="name"
            placeholder="Nama lengkap"
            registration={register("name")}
            {...glassInputProps}
          />
        </UIFormField>

        <UIFormField label="Email" isRequired error={errors.email?.message} className="!mb-0">
          <BaseTextInput
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@perusahaan.com"
            registration={register("email")}
            {...glassInputProps}
          />
        </UIFormField>

        <UIFormField label="Password" isRequired error={errors.password?.message} className="!mb-0">
          <BasePasswordStrengthInput name="password" control={control} {...glassInputProps} />
        </UIFormField>

        <UIFormField
          label="Ulangi password"
          isRequired
          error={errors.password_confirmation?.message}
          className="!mb-0"
        >
          <BasePasswordInput
            name="password_confirmation"
            autoComplete="new-password"
            registration={register("password_confirmation")}
            {...glassInputProps}
          />
        </UIFormField>

        <BaseButton
          type="submit"
          size="lg"
          width="full"
          rounded="xl"
          colorPalette="primary"
          isLoading={registerMutation.isPending}
          loadingText="Memproses..."
        >
          Daftar
        </BaseButton>
      </AppFormWrapper>

      <p className="mt-8 text-center text-sm text-gray-700 dark:text-gray-300">
        Sudah punya akun? <AuthLink to="../login">Masuk</AuthLink>
      </p>
    </AuthCard>
  );
}
