import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { posService } from "@/services/pos.service";
import { toListParams } from "@/types/api.types";
import type { ServerSideParams } from "@/types/datatable.types";
import { getErrorMessage } from "@/utils/error.utils";

export const posKeys = {
  all: ["pos"] as const,
  products: ["pos", "products"] as const,
  customers: ["pos", "customers"] as const,
  summary: ["pos", "summary"] as const,
  orders: (params: ServerSideParams) => ["pos", "orders", params] as const,
};

export const usePosProducts = () => useQuery({ queryKey: posKeys.products, queryFn: posService.products });

export const usePosCustomers = () => useQuery({ queryKey: posKeys.customers, queryFn: posService.customers });

export const usePosSummary = () => useQuery({ queryKey: posKeys.summary, queryFn: posService.summary });

export const usePosOrders = (params: ServerSideParams) =>
  useQuery({
    queryKey: posKeys.orders(params),
    queryFn: () => posService.orders(toListParams(params)),
    placeholderData: keepPreviousData,
  });

/** Pesan salahnya ditampilkan di formulir voucher, bukan lewat toast. */
export const useCheckVoucher = () => useMutation({ mutationFn: posService.voucher });

/** Stok, poin, dan ringkasan ikut dimuat ulang, juga saat gagal karena stoknya berubah. */
const useOrderMutationOptions = () => {
  const queryClient = useQueryClient();
  return {
    onSettled: () => void queryClient.invalidateQueries({ queryKey: posKeys.all }),
    onError: (error: unknown) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  };
};

export const useCreatePosOrder = () => useMutation({ mutationFn: posService.createOrder, ...useOrderMutationOptions() });

export const useRefundPosOrder = () => useMutation({ mutationFn: posService.refundOrder, ...useOrderMutationOptions() });
