import { useQuery } from "@tanstack/react-query";

import { formComplexService } from "@/services/form-complex.service";
import { formComplexKeys } from "./keys";

// ─── useFormComplexOptions (dropdown & checkbox options) ───────────

export function useFormComplexOptions() {
  return useQuery({
    queryKey: formComplexKeys.options(),
    queryFn: formComplexService.getOptions,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60_000,
  });
}
