import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BasePasswordInput } from "@/components/shared/atoms/BasePasswordInput";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { toaster } from "@/components/ui/toaster";
import { useLogin } from "@/hooks/api/auth";
import { useAuthStore } from "@/stores/authStore";
import { getErrorMessage } from "@/utils/error.utils";

import { AuthLink } from "./AuthLink";

const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

type LoginValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  title?: string;
  description?: string;
}

/** Form login yang dipakai semua varian split. Setelah berhasil, `GuestRoute` yang mengarahkan halaman. */
export const LoginForm = ({
  title = "Masuk",
  description = "Masukkan email dan password akunmu.",
}: LoginFormProps) => {
  const setAuth = useAuthStore((state) => state.setAuth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const loginMutation = useLogin({
    onSuccess: ({ data }) => {
      if (!data?.token) throw new Error("Respons login tidak berisi token");
      setAuth(data.token, data.user);
    },
    onError: (error) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  });

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white">{title}</h1>
      <p className="mb-8 mt-2 text-sm text-gray-600 dark:text-gray-400">{description}</p>

      <AppFormWrapper
        onSubmit={handleSubmit((values) => loginMutation.mutate(values))}
        className="flex flex-col gap-5"
      >
        <UIFormField label="Email" isRequired error={errors.email?.message} className="!mb-0">
          <BaseTextInput
            name="email"
            type="email"
            autoComplete="username"
            placeholder="nama@perusahaan.com"
            size="lg"
            registration={register("email")}
          />
        </UIFormField>

        <UIFormField label="Password" isRequired error={errors.password?.message} className="!mb-0">
          <BasePasswordInput
            name="password"
            autoComplete="current-password"
            size="lg"
            registration={register("password")}
          />
        </UIFormField>

        <div className="-mt-1 text-right text-sm">
          <AuthLink to="../forgot-password">Lupa password?</AuthLink>
        </div>

        <BaseButton
          type="submit"
          size="lg"
          width="full"
          colorPalette="primary"
          isLoading={loginMutation.isPending}
          loadingText="Memproses..."
        >
          Masuk
        </BaseButton>
      </AppFormWrapper>

      <p className="mt-8 text-center text-sm text-gray-600 dark:text-gray-400">
        Belum punya akun? <AuthLink to="../register">Daftar</AuthLink>
      </p>
    </>
  );
};
