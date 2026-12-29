import { http } from "msw";

import { API_URL, failure, paginate, success, withSession } from "./helpers";

interface MockCrudOptions<T> {
  /** Sama dengan path di service, mis. `"/cms/tags"`. */
  path: string;
  /** Nama data di pesan dari server, mis. `"Tag"`. */
  label: string;
  createItems: () => T[];
  /** Field yang ikut dicari lewat `search`. */
  searchIn: (keyof T)[];
  /** Field yang tidak boleh kembar. Pelanggarannya dijawab 422. */
  unique?: (keyof T & string)[];
  /** Lengkapi data sebelum dikirim, mis. dengan data dari modul lain. */
  resolve?: (item: T) => T;
}

/**
 * API tiruan untuk satu resource, pasangan dari `createCrudService`. Perubahannya hanya bertahan
 * sampai halaman di-refresh.
 */
export const createMockCrud = <T extends { id: number; created_at: string }>({
  path,
  label,
  createItems,
  searchIn,
  unique = [],
  resolve = (item) => item,
}: MockCrudOptions<T>) => {
  let items = createItems();
  const url = `${API_URL}${path}`;
  /** Modul di `config/permissions.ts` bernama sama dengan bagian akhir path-nya. */
  const module = path.split("/").pop();

  const find = (id: unknown) => items.find((item) => item.id === Number(id));
  const notFound = () => failure(404, `${label} not found.`);

  const refuseDuplicate = (body: Partial<T>, exceptId?: number) => {
    const normalize = (value: unknown) => String(value).trim().toLowerCase();
    const field = unique.find(
      (name) =>
        body[name] != null &&
        items.some((item) => item.id !== exceptId && normalize(item[name]) === normalize(body[name]))
    );
    if (!field) return undefined;

    const message = `The ${field.replace(/_/g, " ")} has already been taken.`;
    return failure(422, message, { [field]: [message] });
  };

  const handlers = [
    http.get(
      url,
      withSession(({ request }) => {
        const page = paginate(request, items, searchIn);
        return success({ ...page, data: page.data.map(resolve) });
      }, [`${module}.view`])
    ),

    http.get(
      `${url}/:id`,
      withSession(({ params }) => {
        const item = find(params["id"]);
        return item ? success(resolve(item)) : notFound();
      }, [`${module}.view`])
    ),

    http.post(
      url,
      withSession(async ({ request }) => {
        const body = (await request.json()) as Partial<T>;
        const refusal = refuseDuplicate(body);
        if (refusal) return refusal;

        const item = {
          ...body,
          id: Math.max(0, ...items.map(({ id }) => id)) + 1,
          created_at: new Date().toISOString(),
        } as T;
        items = [item, ...items];
        return success(resolve(item), `${label} created`, 201);
      }, [`${module}.create`])
    ),

    http.put(
      `${url}/:id`,
      withSession(async ({ params, request }) => {
        const item = find(params["id"]);
        if (!item) return notFound();

        const body = (await request.json()) as Partial<T>;
        const refusal = refuseDuplicate(body, item.id);
        if (refusal) return refusal;

        const updated = { ...item, ...body, id: item.id };
        items = items.map((current) => (current.id === item.id ? updated : current));
        return success(resolve(updated), `${label} updated`);
      }, [`${module}.update`])
    ),

    http.delete(
      `${url}/:id`,
      withSession(({ params }) => {
        const item = find(params["id"]);
        if (!item) return notFound();

        items = items.filter(({ id }) => id !== item.id);
        return success(null, `${label} deleted`);
      }, [`${module}.delete`])
    ),
  ];

  return {
    handlers,
    getItems: () => items,
    /** Kembalikan ke data awal, untuk test. */
    reset: () => {
      items = createItems();
    },
  };
};
