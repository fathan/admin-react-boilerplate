import type { ApiResponse, ListParams, PaginatedData } from "@/types/api.types";
import type {
  CreatePosOrderPayload,
  PosCustomer,
  PosOrder,
  PosProduct,
  PosSummary,
  PosVoucher,
} from "@/types/pos.types";
import { api } from "./api";

const PATH = "/cms/pos";

export const posService = {
  products: async () => (await api.get<ApiResponse<PosProduct[]>>(`${PATH}/products`)).data.data,

  customers: async () => (await api.get<ApiResponse<PosCustomer[]>>(`${PATH}/customers`)).data.data,

  voucher: async (code: string) =>
    (await api.get<ApiResponse<PosVoucher>>(`${PATH}/vouchers/${encodeURIComponent(code)}`)).data.data,

  summary: async () => (await api.get<ApiResponse<PosSummary>>(`${PATH}/orders/summary`)).data.data,

  orders: async (params: ListParams) =>
    (await api.get<ApiResponse<PaginatedData<PosOrder>>>(`${PATH}/orders`, { params })).data.data,

  createOrder: async (payload: CreatePosOrderPayload) =>
    (await api.post<ApiResponse<PosOrder>>(`${PATH}/orders`, payload)).data.data,

  refundOrder: async ({ id, reason }: { id: number; reason: string }) =>
    (await api.post<ApiResponse<PosOrder>>(`${PATH}/orders/${id}/refund`, { reason })).data.data,
};
