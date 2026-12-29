import type { createCrudService } from "@/services/crud.service";
import type { ServerSideParams } from "@/types/datatable.types";
import { createCrudHooks } from "./createCrudHooks";

interface NestedCrudHooksOptions<T, Create, Update> {
  /** Awalan query key, harus unik, mis. `"tasks"`. */
  key: string;
  label: [singular: string, plural: string];
  /** Service untuk satu induk, mis. `(projectId) => createCrudService("/cms/projects/7/tasks")`. */
  service: (parentId: string) => ReturnType<typeof createCrudService<T, Create, Update>>;
}

/**
 * Sama dengan `createCrudHooks`, untuk data di dalam data lain. Setiap hook menerima id induknya lebih dulu,
 * dan cache tiap induk terpisah:
 *
 *   const { data } = useTasks(projectId, params);
 */
export const createNestedCrudHooks = <T extends { id: number | string }, Create, Update = Partial<Create>>({
  key,
  label,
  service,
}: NestedCrudHooksOptions<T, Create, Update>) => {
  const create = (parentId: string) =>
    createCrudHooks<T, Create, Update>({ key: `${key}/${parentId}`, label, service: service(parentId) });
  const hooks = new Map<string, ReturnType<typeof create>>();

  const of = (parentId: string) => {
    const found = hooks.get(parentId) ?? create(parentId);
    hooks.set(parentId, found);
    return found;
  };

  return {
    keys: (parentId: string) => of(parentId).keys,
    useList: (parentId: string, params: ServerSideParams) => of(parentId).useList(params),
    useAll: (parentId: string) => of(parentId).useAll(),
    useDetail: (parentId: string, id: string) => of(parentId).useDetail(id),
    useCreate: (parentId: string) => of(parentId).useCreate(),
    useUpdate: (parentId: string) => of(parentId).useUpdate(),
    useRemove: (parentId: string) => of(parentId).useRemove(),
  };
};
