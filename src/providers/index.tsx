import { LocaleProvider } from "@ark-ui/react/locale";
import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes"
import { Provider as ChakraProvider } from "@/components/ui/provider";
import { Toaster } from "@/components/ui/toaster";
import { DEFAULT_COLOR_MODE } from "@/config/appearance";
import { useApplyAppearance } from "@/hooks/shared/useApplyAppearance";
import { queryClient } from "@/lib/queryClient";
import { useAppStore } from "@/stores/appStore";
import { ModalProvider } from "./modal.providers";

export function AppProviders({ children }: { children: React.ReactNode }) {
  useApplyAppearance();
  const isRtl = useAppStore((state) => state.direction === "rtl");

  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        {/* Chakra membaca arah dari aksara locale. `en-Arab` membuatnya RTL tanpa mengubah format angka dan tanggal. */}
        <LocaleProvider locale={isRtl ? "en-Arab" : "en-US"}>
          <ThemeProvider attribute="class" defaultTheme={DEFAULT_COLOR_MODE} disableTransitionOnChange>
            <ModalProvider>
              {children}
              <Toaster />
            </ModalProvider>
          </ThemeProvider>
        </LocaleProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
}
