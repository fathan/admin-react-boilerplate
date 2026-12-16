import { QueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import type { ApiError } from "@/types/api.types";
import { getErrorMessage } from "@/utils/error.utils";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Error 4xx (tidak ditemukan, tidak berhak) tidak akan berubah jika dicoba ulang.
      retry: (failureCount, error) => {
        const { status = 0 } = error as Partial<ApiError>;
        return (status < 400 || status >= 500) && failureCount < 2;
      },
    },
  },
});

// Data user sebelumnya tidak boleh tersisa saat sesi berakhir atau berganti user.
useAuthStore.subscribe((state, previous) => {
  if (previous.token && state.token !== previous.token) {
    queryClient.clear();
  }
});

queryClient.getQueryCache().subscribe((event) => {
  if (event?.type === "updated") {
    const error = event.query.state.error;

    if (error) {
      console.error(getErrorMessage(error));
    }
  }
});

queryClient.getMutationCache().subscribe((event) => {
  if (event?.type === "updated") {
    const error = event.mutation.state.error;

    if (error) {
      console.error(getErrorMessage(error));
    }
  }
});