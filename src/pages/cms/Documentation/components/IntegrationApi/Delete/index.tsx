import { useState } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import { AppDialog } from "@/components/shared/organisms/AppDialog";
import { useBulkDeleteUsers, useDeleteUser, useUsers } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import type { User } from "@/types/user.types";
import { DemoUserTable } from "../Shared/DemoUserTable";
import { firstPage } from "../Shared/demoData";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";

/* ================= DATA ================= */

const INVALIDATE_ROWS: DocPropsRow[] = [
  { name: "userKeys.all", type: '["users"]', note: "Semua cache user: list dan detail. Dipakai create dan update." },
  { name: "userKeys.lists()", type: '["users", "list"]', note: "Hanya daftar. Dipakai delete, karena memuat ulang detail user yang sudah dihapus hanya menghasilkan 404." },
  { name: "userKeys.detail(id)", type: '["users", "detail", id]', note: "Satu user saja." },
];

/* ================= CONTOH KECIL ================= */

/** 1. Tombol hapus per baris + dialog konfirmasi. */
const DeleteWithConfirmExample = () => {
  const { data, isLoading } = useUsers(firstPage(5));
  const { mutate, isPending } = useDeleteUser();
  const [target, setTarget] = useState<User | null>(null);
  const { entries } = useRequestLog({ match: (config) => config.method === "delete", limit: 3 });

  const confirmDelete = () => {
    if (!target) return;
    mutate(String(target.id), { onSuccess: () => setTarget(null) });
  };

  if (isLoading) return <BaseLoaderSpiner centered />;

  return (
    <div className="flex flex-col gap-3">
      <DemoUserTable
        renderActions={(user) => (
          <BaseButton colorPalette="red" size="xs" variant="ghost" onClick={() => setTarget(user)}>
            Hapus
          </BaseButton>
        )}
        users={data?.data.data ?? []}
      />

      <AppDialog
        cancelText="Batal"
        confirmText="Hapus"
        description={target ? `${target.name} (${target.email}) akan dihapus dan tidak bisa login lagi.` : undefined}
        isLoading={isPending}
        open={!!target}
        title="Hapus user?"
        variant="danger"
        onConfirm={confirmDelete}
        onOpenChange={(open) => {
          if (!open && !isPending) setTarget(null);
        }}
      />

      <RequestLogPanel entries={entries} />
    </div>
  );
};

/** 2. Hapus beberapa user sekaligus. */
const BulkDeleteExample = () => {
  const { data } = useUsers(firstPage(5));
  const { mutate, isPending } = useBulkDeleteUsers();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const users = data?.data.data ?? [];
  const selectedUsers = users.filter((user) => selectedIds.includes(user.id));

  const toggle = (id: number) =>
    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));

  const confirmDelete = () =>
    mutate(selectedUsers, {
      onSuccess: () => {
        setSelectedIds([]);
        setIsConfirmOpen(false);
      },
    });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">{selectedUsers.length} dipilih</span>
        <BaseButton
          colorPalette="red"
          disabled={!selectedUsers.length}
          size="sm"
          variant="outline"
          onClick={() => setIsConfirmOpen(true)}
        >
          Hapus terpilih
        </BaseButton>
      </div>

      <DemoUserTable
        renderLeading={(user) => (
          <input
            aria-label={`Pilih ${user.name}`}
            checked={selectedIds.includes(user.id)}
            type="checkbox"
            onChange={() => toggle(user.id)}
          />
        )}
        users={users}
      />

      <AppDialog
        cancelText="Batal"
        confirmText="Hapus semua"
        description={`${selectedUsers.map((user) => user.name).join(", ")} akan dihapus.`}
        isLoading={isPending}
        open={isConfirmOpen}
        title={`Hapus ${selectedUsers.length} user?`}
        variant="danger"
        onConfirm={confirmDelete}
        onOpenChange={(open) => {
          if (!isPending) setIsConfirmOpen(open);
        }}
      />
    </div>
  );
};

/* ================= HALAMAN ================= */

const DocIntegrationApiDelete = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Hapus satu data dengan konfirmasi"
      description={
        <>
          <code>useDeleteUser</code> menerima id sebagai string. Simpan user yang akan dihapus di state, tampilkan{" "}
          <code>AppDialog</code>, lalu panggil <code>mutate</code> saat dikonfirmasi. Dialog baru ditutup setelah
          sukses, sehingga tombolnya menampilkan loading selama request berjalan.
        </>
      }
      code={`const { mutate, isPending } = useDeleteUser();
const [target, setTarget] = useState<User | null>(null);

const confirmDelete = () => {
  if (!target) return;
  mutate(String(target.id), { onSuccess: () => setTarget(null) });
};

<Button colorPalette="red" onClick={() => setTarget(user)}>Hapus</Button>

<AppDialog
  variant="danger"
  open={!!target}
  title="Hapus user?"
  description={\`\${target?.name} akan dihapus dan tidak bisa login lagi.\`}
  confirmText="Hapus"
  isLoading={isPending}
  onConfirm={confirmDelete}
  onOpenChange={(open) => { if (!open && !isPending) setTarget(null); }}
/>

// Request: DELETE /cms/users/12  →  { "success": true, "message": "User deleted", "data": null }`}
    >
      <DeleteWithConfirmExample />
    </DocExample>

    <DocExample
      title="2. Hapus massal"
      description={
        <>
          <code>useBulkDeleteUsers</code> menerima array <code>User</code>. Hasilnya diringkas dalam satu toast, mis.
          "2 of 3 users deleted" beserta alasan kegagalan pertama.
        </>
      }
      code={`const { mutate, isPending } = useBulkDeleteUsers();

mutate(selectedUsers, {
  onSuccess: () => {
    clearSelection();
    setIsConfirmOpen(false);
  },
});

// hooks/api/users/mutations.ts
export function useBulkDeleteUsers() {
  const showResult = useBulkResult("deleted");
  return useMutation({
    mutationFn: (users: User[]) =>
      runForEach(users, (user) => userService.remove(String(user.id))),
    // runForEach tidak melempar error: hasilnya daftar yang gagal
    onSuccess: (failures, users) => showResult(failures, users.length),
  });
}`}
    >
      <BulkDeleteExample />
    </DocExample>

    <DocExample
      title="3. Cache apa yang di-refresh setelah hapus?"
      description={
        <>
          Setelah create dan update, hook me-refresh semua cache user (<code>userKeys.all</code>). Setelah delete,
          hanya daftar (<code>userKeys.lists()</code>), karena detail user yang sudah dihapus tidak perlu dimuat ulang.
        </>
      }
      code={`// hooks/api/users/mutations.ts
export function useDeleteUser() {
  return useMutation({
    mutationFn: (id: string) => userService.remove(id),
    ...useUserMutationOptions("User deleted", userKeys.lists()),
  });
}

// Jika user sedang membuka halaman detail lalu menghapusnya, pindahkan dari halaman itu:
mutate(id, { onSuccess: () => navigate("/users/list", { replace: true }) });

// Opsional: buang cache detail-nya sekalian
queryClient.removeQueries({ queryKey: userKeys.detail(id) });`}
    >
      <DocPropsTable caption="Kunci yang bisa di-invalidate" rows={INVALIDATE_ROWS} />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiDelete;
