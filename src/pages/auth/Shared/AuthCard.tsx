import type { ReactNode } from "react";

import LoginBackdrop from "@/pages/auth/Login/components/LoginBackdrop";

/** Gaya input di atas kartu kaca, sama seperti di halaman Login. */
export const glassInputProps = {
  size: "lg",
  rounded: "xl",
  colorPalette: "primary",
  bg: { base: "whiteAlpha.700", _dark: "whiteAlpha.100" },
  borderColor: { base: "blackAlpha.300", _dark: "whiteAlpha.300" },
  _invalid: { borderColor: { base: "red.500", _dark: "red.400" } },
  _placeholder: { color: { base: "gray.600", _dark: "gray.400" } },
} as const;

interface AuthCardProps {
  title: string;
  description: ReactNode;
  children: ReactNode;
}

/** Kartu kaca di atas siluet dashboard, serasi dengan halaman Login. */
export const AuthCard = ({ title, description, children }: AuthCardProps) => (
  <>
    <LoginBackdrop />

    <main className="relative w-full max-w-[29rem] px-4 py-10">
      <div className="rounded-3xl border border-white/70 bg-white/95 p-7 shadow-2xl shadow-digital-blue-800/20 supports-[backdrop-filter]:bg-white/60 supports-[backdrop-filter]:backdrop-blur-2xl supports-[backdrop-filter]:backdrop-saturate-150 dark:border-white/10 dark:bg-digital-blue-950/95 dark:shadow-black/50 dark:supports-[backdrop-filter]:bg-digital-blue-950/60 sm:p-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight text-digital-blue-950 dark:text-white">{title}</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">{description}</p>
        </div>
        {children}
      </div>
    </main>
  </>
);
