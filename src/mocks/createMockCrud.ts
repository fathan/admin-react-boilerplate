import { http } from "msw";
import { v4 as uuid } from "uuid";

import { API_URL, failure, paginate, success, withSession } from "./helpers";

interface MockCrudOptions<T> {
  /** Sama dengan path di service, mis. `"/cms/tags"`, atau `"/cms/projects/:parentId/tasks"` jika punya induk. */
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
  /** Field berisi id induknya, mis. `"project_id"`. Yang dilayani hanya data milik `:parentId` di alamatnya. */
  parentKey?: keyof T & string;
}

/**
 * API tiruan untuk satu resource, pasangan dari `createCrudService`. Perubahannya hanya bertahan
 * sampai halaman di-refresh.
 */
export const createMockCrud = <T extends { id: number | string; created_at: string }>({
  path,
  label,
  createItems,
  searchIn,
  unique = [],
  resolve = (item) => item,
  parentKey,
}: MockCrudOptions<T>) => {
  let items = createItems();
  const usesUuid = typeof items[0]?.id === "string";
  const usesParentUuid = !!parentKey && typeof items[0]?.[parentKey] === "string";
  const url = `${API_URL}${path}`;
  /** Modul di `config/permissions.ts` bernama sama dengan bagian akhir path-nya. */
  const module = path.split("/").pop();

  type Params = Record<string, unknown>;
  const ofParent = ({ parentId }: Params) =>
    parentKey ? items.filter((item) => String(item[parentKey]) === parentId) : items;
  const find = (params: Params) => ofParent(params).find((item) => String(item.id) === params["id"]);
  const notFound = () => failure(404, `${label} not found.`);

  const refuseDuplicate = (body: Partial<T>, exceptId?: T["id"]) => {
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
      withSession(({ request, params }) => {
        const page = paginate(request, ofParent(params), searchIn);
        return success({ ...page, data: page.data.map(resolve) });
      }, [`${module}.view`])
    ),

    http.get(
      `${url}/:id`,
      withSession(({ params }) => {
        const item = find(params);
        return item ? success(resolve(item)) : notFound();
      }, [`${module}.view`])
    ),

    http.post(
      url,
      withSession(async ({ request, params }) => {
        const body = (await request.json()) as Partial<T>;
        const refusal = refuseDuplicate(body);
        if (refusal) return refusal;

        const item = {
          ...body,
          ...(parentKey && { [parentKey]: usesParentUuid ? params["parentId"] : Number(params["parentId"]) }),
          // Bukan crypto.randomUUID, karena itu hanya ada di HTTPS dan localhost
          id: usesUuid ? uuid() : Math.max(0, ...items.map(({ id }) => Number(id))) + 1,
          created_at: new Date().toISOString(),
        } as T;
        items = [item, ...items];
        return success(resolve(item), `${label} created`, 201);
      }, [`${module}.create`])
    ),

    http.put(
      `${url}/:id`,
      withSession(async ({ params, request }) => {
        const item = find(params);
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
        const item = find(params);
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
