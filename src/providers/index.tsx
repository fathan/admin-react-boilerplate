import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes"
import { Provider as ChakraProvider } from "@/components/ui/provider";
import { Toaster } from "@/components/ui/toaster";
import { queryClient } from "@/lib/queryClient";
import { ModalProvider } from "./modal.providers";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider>
        <ThemeProvider attribute="class" disableTransitionOnChange>
          <ModalProvider>
            {children}
            <Toaster />
          </ModalProvider>
        </ThemeProvider>
      </ChakraProvider>
    </QueryClientProvider>
  );
}
