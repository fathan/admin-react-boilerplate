import { useMutation } from "@tanstack/react-query";

import { formComplexService } from "@/services/form-complex.service";
import { toaster } from "@/components/ui/toaster";

// ─── useSubmitFormComplex (kirim FormData) ───────────

export function useSubmitFormComplex() {
  return useMutation({
    mutationFn: formComplexService.submit,
    onSuccess: () => {
      toaster.create({
        title: "Data berhasil dikirim",
        type: "success",
      });
    },
    onError: (error: any) => {
      toaster.create({
        title: "Gagal mengirim data",
        description: error?.message,
        type: "error",
      });
    },
  });
}
