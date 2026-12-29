import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import type { createCrudService } from "@/services/crud.service";
import { toListParams } from "@/types/api.types";
import type { ServerSideParams } from "@/types/datatable.types";
import { runForEach } from "@/utils/async.utils";
import { getErrorMessage } from "@/utils/error.utils";

interface CrudHooksOptions<T, Create, Update> {
  /** Awalan query key, harus unik, mis. `"tags"`. */
  key: string;
  /** Nama data di pesan toast, mis. `["Tag", "tags"]` untuk "Tag created" dan "3 tags deleted". */
  label: [singular: string, plural: string];
  service: ReturnType<typeof createCrudService<T, Create, Update>>;
}

/**
 * Buat hook CRUD standar untuk satu resource, pasangan dari `createCrudService`:
 *
 *   export const { useList: useTags, useCreate: useCreateTag } = createCrudHooks({ ... });
 *
 * Semua mutation memberi toast dan memperbarui data. Halaman cukup mengurus langkah berikutnya,
 * misalnya pindah halaman. Hook tambahan ditulis biasa di samping hasilnya.
 */
export const createCrudHooks = <T extends { id: number | string }, Create, Update = Partial<Create>>({
  key,
  label: [singular, plural],
  service,
}: CrudHooksOptions<T, Create, Update>) => {
  const keys = {
    all: [key] as const,
    lists: () => [key, "list"] as const,
    list: (params: ServerSideParams) => [key, "list", params] as const,
    detail: (id: string) => [key, "detail", id] as const,
  };

  const showError = (error: unknown) => {
    toaster.create({ title: getErrorMessage(error), type: "error" });
  };

  const useSaveOptions = (title: string, queryKey: QueryKey = keys.all) => {
    const queryClient = useQueryClient();

    return {
      onSuccess: () => {
        toaster.create({ title, type: "success" });
        void queryClient.invalidateQueries({ queryKey });
      },
      onError: showError,
    };
  };

  return {
    keys,

    useList: (params: ServerSideParams) =>
      useQuery({
        queryKey: keys.list(params),
        queryFn: () => service.list(toListParams(params)),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        staleTime: 30_000,
      }),

    /** Semua data sekaligus, untuk tabel client-side. Pakai hanya untuk data yang jumlahnya terbatas. */
    useAll: () =>
      useQuery({
        queryKey: [...keys.lists(), "all"],
        queryFn: service.all,
        refetchOnWindowFocus: false,
        staleTime: 30_000,
      }),

    useDetail: (id: string) =>
      useQuery({ queryKey: keys.detail(id), queryFn: () => service.detail(id), enabled: !!id }),

    useCreate: () => useMutation({ mutationFn: service.create, ...useSaveOptions(`${singular} created`) }),

    useUpdate: () =>
      useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Update }) => service.update(id, payload),
        ...useSaveOptions(`${singular} updated`),
      }),

    /** Hapus satu atau beberapa sekaligus. Jika beberapa, yang gagal tidak menghentikan yang lain. */
    useRemove: () => {
      const queryClient = useQueryClient();

      return useMutation({
        mutationFn: async (items: T[]) => {
          const [first] = items;
          if (!first || items.length > 1) return runForEach(items, ({ id }) => service.remove(String(id)));

          await service.remove(String(first.id));
          return [];
        },
        onSuccess: (failures, items) => {
          const doneCount = items.length - failures.length;

          if (failures[0]) {
            toaster.create({
              title: `${doneCount} of ${items.length} ${plural} deleted`,
              description: getErrorMessage(failures[0].error),
              type: doneCount ? "warning" : "error",
            });
          } else {
            const title = items.length === 1 ? `${singular} deleted` : `${doneCount} ${plural} deleted`;
            toaster.create({ title, type: "success" });
          }
          // Hanya daftar: memuat ulang detail yang baru dihapus akan menghasilkan 404.
          void queryClient.invalidateQueries({ queryKey: keys.lists() });
        },
        onError: showError,
      });
    },
  };
};
