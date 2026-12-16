import type { ServerSideParams } from "@/types/datatable.types";

// ─── Response ─────────────────────────────────────────────────────────────────
// Contoh response Laravel dengan wrapper:
//
// {
//   "success": true,
//   "message": "Users retrieved successfully",
//   "data": {
//     "data": [...],
//     "meta": { "current_page": 1, "total": 87, ... },
//     "links": { "first": "...", "next": "..." }
//   }
// }

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Sesuai format bawaan Laravel paginator: https://laravel.com/docs/pagination

export interface LaravelPaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface LaravelPaginationLinks {
  first: string;
  last: string;
  prev: string | null;
  next: string | null;
}

export interface PaginatedData<T> {
  data: T[];
  meta: LaravelPaginationMeta;
  links: LaravelPaginationLinks;
}

/** Bentuk error yang di-reject oleh `services/api.ts`. */
export interface ApiError {
  message: string;
  status: number;
  /** Pesan validasi Laravel per field (422), contoh: { email: ["The email has already been taken."] } */
  errors?: Record<string, string[]> | null;
}

// ─── Request ──────────────────────────────────────────────────────────────────
// GET /cms/users?page=1&per_page=10&search=alice&sort_by=name&sort_dir=asc

export interface ListParams {
  page: number;
  per_page: number;
  search?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  /** Filter tabel, contoh: role=admin, join_date_from=2026-01-01 */
  [filter: string]: string | number | undefined;
}

/** Ubah parameter tabel (AppDataTable) menjadi query params untuk API. */
export function toListParams(params: ServerSideParams): ListParams {
  const sortCol = params.sorting[0];

  return {
    ...params.filters,
    page: params.page,
    per_page: params.pageSize,
    search: params.search || undefined,
    sort_by: sortCol?.id,
    sort_dir: sortCol ? (sortCol.desc ? "desc" : "asc") : undefined,
  };
}
