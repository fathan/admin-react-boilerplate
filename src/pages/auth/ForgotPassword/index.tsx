import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { AppFormWrapper } from "@/components/shared/organisms/AppFormWrapper";
import { toaster } from "@/components/ui/toaster";
import { useForgotPassword } from "@/hooks/api/auth";
import { AuthCard, glassInputProps } from "@/pages/auth/Shared/AuthCard";
import { AuthLink } from "@/pages/auth/Shared/AuthLink";
import { getErrorMessage } from "@/utils/error.utils";

const formSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
});

type FormValues = z.infer<typeof formSchema>;

export default function ForgotPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: { email: "" } });

  const mutation = useForgotPassword({
    onError: (error) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  });

  const backToLogin = (
    <p className="mt-8 text-center text-sm">
      <AuthLink to="../login">Kembali ke halaman login</AuthLink>
    </p>
  );

  if (mutation.isSuccess) {
    return (
      <AuthCard
        title="Cek email kamu"
        // Tidak memastikan apakah emailnya terdaftar, supaya daftar akun tidak bisa ditebak dari sini.
        description={
          <span role="status">
            Jika <strong className="break-all">{mutation.variables.email}</strong> terdaftar, link untuk membuat password
            baru sudah dikirim. Cek juga folder spam.
          </span>
        }
      >
        <BaseButton variant="outline" size="lg" width="full" rounded="xl" onClick={() => mutation.reset()}>
          Pakai email lain
        </BaseButton>
        {backToLogin}
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Lupa password" description="Masukkan email akunmu. Kami kirim link untuk membuat password baru.">
      <AppFormWrapper onSubmit={handleSubmit((values) => mutation.mutate(values))} className="flex flex-col gap-5">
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

        <BaseButton
          type="submit"
          size="lg"
          width="full"
          rounded="xl"
          colorPalette="primary"
          isLoading={mutation.isPending}
          loadingText="Mengirim..."
        >
          Kirim link
        </BaseButton>
      </AppFormWrapper>
      {backToLogin}
    </AuthCard>
  );
}
