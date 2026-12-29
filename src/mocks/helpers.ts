import { delay, HttpResponse, type HttpResponseResolver } from "msw";

import type { ApiError, ApiResponse, PaginatedData } from "@/types/api.types";
import type { Permission } from "@/config/permissions";
import { getAccess } from "@/utils/access.utils";
import { MOCK_ACCOUNTS } from "./accounts";
import { getMockPermissions } from "./roleStore";

export const API_URL = import.meta.env.VITE_API_URL;
export const TOKEN_PREFIX = "mock-token-";

export const success = <T>(data: T, message = "OK", status = 200) =>
  HttpResponse.json<ApiResponse<T>>({ success: true, message, data }, { status });

export const failure = (status: number, message: string, errors?: ApiError["errors"]) =>
  HttpResponse.json({ message, errors }, { status });

/** Endpoint yang butuh login, dan izin tertentu jika `permissions` diisi. */
export const withSession = (resolver: HttpResponseResolver, permissions: string[] = []): HttpResponseResolver => async (info) => {
  await delay();

  const account = MOCK_ACCOUNTS.find(
    ({ role }) => info.request.headers.get("Authorization") === `Bearer ${TOKEN_PREFIX}${role}`
  );

  if (!account) return failure(401, "Unauthenticated.");
  const { can } = getAccess({ role: account.role, permissions: getMockPermissions(account.role) });
  return can(permissions as Permission[]) ? resolver(info) : failure(403, "This action is unauthorized.");
};

const LIST_PARAMS = ["page", "per_page", "search", "sort_by", "sort_dir"];

/** Boolean ditulis `1` atau `0`, sesuai yang diterima validasi `boolean` Laravel. */
const toText = (value: unknown) => (typeof value === "boolean" ? String(Number(value)) : String(value ?? ""));

/**
 * Cari, saring, urutkan, dan bagi per halaman sesuai query param dari `toListParams`.
 * Filter selain itu dicocokkan ke field bernama sama; akhiran `_from` dan `_to` berarti rentang.
 */
export const paginate = <T extends object>(request: Request, items: T[], searchIn: (keyof T)[]): PaginatedData<T> => {
  const params = new URL(request.url).searchParams;
  const page = Number(params.get("page") ?? 1);
  const perPage = Number(params.get("per_page") ?? 10);
  const search = params.get("search")?.toLowerCase() ?? "";
  const sortBy = params.get("sort_by");
  const direction = params.get("sort_dir") === "desc" ? -1 : 1;
  const filters = [...params].filter(([name, value]) => value && !LIST_PARAMS.includes(name));
  const read = (item: T, field: string) => toText((item as Record<string, unknown>)[field]);

  const matches = items.filter(
    (item) =>
      searchIn.map((field) => toText(item[field])).join(" ").toLowerCase().includes(search) &&
      filters.every(([name, value]) => {
        if (name.endsWith("_from")) return read(item, name.slice(0, -5)) >= value;
        // Tanggal akhir ikut dihitung, juga jika datanya menyertakan jam
        if (name.endsWith("_to")) {
          const text = read(item, name.slice(0, -3));
          return text !== "" && text.slice(0, value.length) <= value;
        }
        return read(item, name) === value;
      })
  );

  if (sortBy) {
    matches.sort((a, b) => direction * read(a, sortBy).localeCompare(read(b, sortBy), "id", { numeric: true }));
  }

  const start = (page - 1) * perPage;
  const data = matches.slice(start, start + perPage);

  return {
    data,
    meta: {
      current_page: page,
      from: data.length ? start + 1 : 0,
      last_page: Math.max(1, Math.ceil(matches.length / perPage)),
      per_page: perPage,
      to: start + data.length,
      total: matches.length,
    },
    links: { first: "", last: "", prev: null, next: null },
  };
};

/** Gambar contoh untuk data tiruan. */
export const SAMPLE_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%2394a3b8'/%3E%3Cpath d='M8 64l20-26 14 16 10-12 20 22z' fill='%23fff'/%3E%3Ccircle cx='56' cy='24' r='8' fill='%23fff'/%3E%3C/svg%3E";

/** Isi contoh untuk `AppEditor`. */
export const toSampleRichText = (text: string) => JSON.stringify([{ type: "paragraph", children: [{ text }] }]);

/** UUID yang tetap untuk data tiruan nomor sekian, mis. `"00000000-0000-4000-8000-000000000007"`. */
export const toSampleUuid = (number: number) => `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;
