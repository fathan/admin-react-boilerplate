import { formSchema, FormSchemaType } from './formSchema';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAuthStore } from '@/stores/authStore';
import { BaseTextInput } from '@/components/shared/atoms/BaseTextInput';
import { BaseCheckbox } from '@/components/shared/atoms/BaseCheckbox';
import { BasePasswordInput } from '@/components/shared/atoms/BasePasswordInput';
import { AppFormWrapper } from '@/components/shared/organisms/AppFormWrapper';
import UIFormField from '@/components/shared/molecules/UIFormField';
import BaseButton from '@/components/shared/atoms/BaseButton';
import { toaster } from '@/components/ui/toaster';
import { useLogin } from '@/hooks/api/auth';
import { getErrorMessage } from '@/utils/error.utils';
import { sleep } from '@/utils/global.utils';
import { useEffect, useState } from 'react';
import LoginBackdrop from './components/LoginBackdrop';

const glassInputProps = {
  size: "lg",
  rounded: "xl",
  colorPalette: "blue",
  bg: { base: "whiteAlpha.700", _dark: "whiteAlpha.100" },
  borderColor: { base: "blackAlpha.300", _dark: "whiteAlpha.300" },
  _invalid: { borderColor: { base: "red.500", _dark: "red.400" } },
  _placeholder: { color: { base: "gray.600", _dark: "gray.400" } },
} as const;

export default function Login() {
  const [isSignedIn, setIsSignedIn] = useState(false);

  const loginMutation = useLogin({
    onSuccess: async (response) => {
      const session = response?.data;
      if (!session?.token) throw new Error("Login response did not include a token");

      setIsSignedIn(true);

      await toaster.create({
        title: "Login success",
        type: "success",
      });

      await sleep(2000);

      // GuestRoute mengarahkan ke halaman tujuan begitu token tersimpan.
      setAuth(session.token, session.user);
    },
    onError: (error) => {
      setIsSignedIn(false);

      toaster.create({
        title: getErrorMessage(error),
        type: "error",
      });
    },
  });

  const loading = loginMutation.isPending;

  const setAuth = useAuthStore((state) => state.setAuth);

  const defaultValues ={
    email: "",
    password: ""
  } as unknown as FormSchemaType;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors }, // isSubmitting
  } = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const onSubmit = (data: FormSchemaType) => {
    loginMutation.mutate({
      email: data.email,
      password: data.password,
    });
  };

  useEffect(() => {
    console.log(import.meta.env.MODE);
  });

  return (
    <>
      <LoginBackdrop isRevealed={isSignedIn} />

      <main className="relative w-full max-w-[29rem] px-4 py-10">
        <div
          className={`rounded-3xl border border-white/70 bg-white/95 p-7 shadow-2xl shadow-digital-blue-800/20 transition duration-700 ease-out supports-[backdrop-filter]:bg-white/60 supports-[backdrop-filter]:backdrop-blur-2xl supports-[backdrop-filter]:backdrop-saturate-150 motion-reduce:transition-none dark:border-white/10 dark:bg-digital-blue-950/95 dark:shadow-black/50 dark:supports-[backdrop-filter]:bg-digital-blue-950/60 sm:p-10 ${
            isSignedIn ? "scale-95 opacity-0" : ""
          }`}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-semibold tracking-tight text-digital-blue-950 dark:text-white">
              Login
            </h1>
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
              Masuk untuk melanjutkan
            </p>
          </div>

          <AppFormWrapper onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <UIFormField
              label="Email"
              isRequired
              error={errors.email?.message}
              className="!mb-0"
            >
              <BaseTextInput
                label="Email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="e.g: usermail@mail.com"
                registration={register("email")}
                {...glassInputProps}
              />
            </UIFormField>

            <UIFormField
              label="Password"
              isRequired
              error={errors.password?.message}
              className="!mb-0"
            >
              <BasePasswordInput
                label="Password"
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                registration={register("password")}
                {...glassInputProps}
              />
            </UIFormField>

            <div className="[&_[data-part=control][data-state=unchecked]]:!border-gray-500">
              <BaseCheckbox<FormSchemaType>
                labelSecondary="Remember me"
                name="rememberMe"
                control={control}
              />
            </div>

            <BaseButton
              type="submit"
              size="lg"
              colorPalette="blue"
              isLoading={loading}
              loadingText="Processing..."
              width="full"
              rounded="xl"
              mt={2}
            >
              Login
            </BaseButton>
          </AppFormWrapper>
        </div>
      </main>
    </>
  );
}
