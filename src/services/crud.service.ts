import type { ApiResponse, ListParams, PaginatedData } from "@/types/api.types";
import { api } from "./api";

/** Jumlah data per permintaan untuk `all`. */
const ALL_PAGE_SIZE = 100;

/**
 * Buat service CRUD standar untuk satu resource:
 *
 *   export const postService = createCrudService<Post, CreatePostPayload>("/cms/posts");
 *
 * Endpoint tambahan ditaruh di samping hasil spread, lihat `user.service.ts`.
 * Sengaja tidak memakai class: method-nya aman dioper langsung ke React Query
 * (`mutationFn: postService.create`) karena tidak bergantung pada `this`.
 */
export const createCrudService = <T, Create, Update = Partial<Create>>(path: string) => ({
  list: async (params: ListParams) => {
    const { data } = await api.get<ApiResponse<PaginatedData<T>>>(path, { params });
    return data;
  },

  /** Semua data, untuk tabel yang mencari dan mengurutkan di browser. Diambil halaman demi halaman sampai habis. */
  all: async () => {
    const items: T[] = [];
    for (let page = 1, lastPage = 1; page <= lastPage; page += 1) {
      const { data } = await api.get<ApiResponse<PaginatedData<T>>>(path, { params: { page, per_page: ALL_PAGE_SIZE } });
      items.push(...data.data.data);
      lastPage = data.data.meta.last_page;
    }
    return items;
  },

  detail: async (id: string) => {
    const { data } = await api.get<ApiResponse<T>>(`${path}/${id}`);
    return data;
  },

  create: async (payload: Create) => {
    const { data } = await api.post<ApiResponse<T>>(path, payload);
    return data;
  },

  update: async (id: string, payload: Update) => {
    const { data } = await api.put<ApiResponse<T>>(`${path}/${id}`, payload);
    return data;
  },

  remove: async (id: string) => {
    const { data } = await api.delete<ApiResponse<null>>(`${path}/${id}`);
    return data;
  },
});
