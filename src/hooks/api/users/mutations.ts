import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

import { toaster } from "@/components/ui/toaster";
import { userService } from "@/services/user.service";
import { CreateUserPayload, UpdateUserPayload, User } from "@/types/user.types";
import { runForEach } from "@/utils/async.utils";
import { getErrorMessage } from "@/utils/error.utils";
import { userKeys } from "./keys";

/**
 * Semua mutation memberi toast dan memperbarui data user. Halaman cukup mengurus
 * langkah berikutnya, misalnya pindah halaman atau menampilkan error per field:
 *
 *   mutate(payload, { onSuccess: () => navigate("/users/list"), onError });
 */
const useUserMutationOptions = (successMessage: string, queryKey: QueryKey = userKeys.all) => {
  const queryClient = useQueryClient();

  return {
    onSuccess: () => {
      toaster.create({ title: successMessage, type: "success" });
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (error: unknown) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  };
};

// ─── Create ───────────────────────────────

export function useCreateUser({ asFormData = false } = {}) {
  return useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      asFormData ? userService.createFormData(payload) : userService.create(payload),
    ...useUserMutationOptions("User created"),
  });
}

// ─── Update ───────────────────────────────

export function useUpdateUser() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      userService.update(id, payload),
    ...useUserMutationOptions("User updated"),
  });
}

// ─── Delete ───────────────────────────────

export function useDeleteUser() {
  return useMutation({
    mutationFn: (id: string) => userService.remove(id),
    // Hanya daftar: memuat ulang detail user yang baru dihapus akan menghasilkan 404.
    ...useUserMutationOptions("User deleted", userKeys.lists()),
  });
}

// ─── Bulk ───────────────────────────────
// Satu request per user lewat endpoint yang sudah ada. Jika backend nanti punya endpoint
// massal, cukup ganti `mutationFn`-nya.

const useBulkResult = (verb: string) => {
  const queryClient = useQueryClient();

  return (failures: { error: unknown }[], total: number) => {
    const doneCount = total - failures.length;

    toaster.create(
      failures.length
        ? {
            title: `${doneCount} of ${total} users ${verb}`,
            description: getErrorMessage(failures[0]!.error),
            type: doneCount ? "warning" : "error",
          }
        : { title: `${total} users ${verb}`, type: "success" }
    );
    queryClient.invalidateQueries({ queryKey: userKeys.all });
  };
};

export function useBulkUpdateUsers() {
  const showResult = useBulkResult("updated");

  return useMutation({
    mutationFn: ({ users, payload }: { users: User[]; payload: UpdateUserPayload }) =>
      runForEach(users, (user) => userService.update(String(user.id), payload)),
    onSuccess: (failures, { users }) => showResult(failures, users.length),
  });
}

export function useBulkDeleteUsers() {
  const showResult = useBulkResult("deleted");

  return useMutation({
    mutationFn: (users: User[]) => runForEach(users, (user) => userService.remove(String(user.id))),
    onSuccess: (failures, users) => showResult(failures, users.length),
  });
}

// ─── Import ───────────────────────────────

interface ImportUsersParams {
  rows: { rowNumber: number; data: CreateUserPayload }[];
  onProgress: (doneCount: number) => void;
}

/** Menghasilkan daftar baris yang ditolak server. Hasilnya ditampilkan di dialog import. */
export function useImportUsers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ rows, onProgress }: ImportUsersParams) => {
      const failures = await runForEach(rows, ({ data }) => userService.create(data), { onProgress });

      return failures
        .map(({ item, error }) => ({ rowNumber: item.rowNumber, message: getErrorMessage(error) }))
        .sort((a, b) => a.rowNumber - b.rowNumber);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKeys.lists() }),
  });
}
