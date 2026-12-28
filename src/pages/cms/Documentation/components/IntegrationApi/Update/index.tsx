import { useMemo, useRef, useState } from "react";
import { NativeSelect, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseLoaderSpiner from "@/components/shared/atoms/BaseLoaderSpiner";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import { useBulkUpdateUsers, useUpdateUser, useUserDetail, useUsers } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { ROLES } from "@/types/auth.types";
import type { UpdateUserPayload, User } from "@/types/user.types";
import { setServerErrors } from "@/utils/form.utils";
import { DemoUserTable } from "../Shared/DemoUserTable";
import { firstPage } from "../Shared/demoData";
import { JsonPreview } from "../Shared/JsonPreview";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { StateChips } from "../Shared/StateChips";
import { formSchema, type FormSchemaType } from "./formSchema";

/* ================= DATA ================= */

const toFormValues = (user: User): FormSchemaType => ({
  name: user.name,
  email: user.email,
  password: "",
  role: user.role,
  status: user.status,
});

/** Ambil field yang diubah user saja. Password kosong berarti tidak diganti, jadi tidak dikirim. */
const toChangedPayload = (values: FormSchemaType, dirtyFields: Partial<Record<keyof FormSchemaType, unknown>>) => {
  const payload: UpdateUserPayload = {};

  if (dirtyFields.name) payload.name = values.name;
  if (dirtyFields.email) payload.email = values.email;
  if (dirtyFields.role) payload.role = values.role;
  if (dirtyFields.status) payload.status = values.status;
  if (values.password) payload.password = values.password;

  return payload;
};

/* ================= CONTOH KECIL ================= */

type EditUserFormProps = {
  user: User;
};

/** Form edit untuk satu user. Dipasang dengan `key={user.id}` supaya form baru saat user lain dipilih. */
const EditUserForm = ({ user }: EditUserFormProps) => {
  const { mutate, isPending } = useUpdateUser();

  // `values` membuat form ikut diperbarui saat data user dari server berubah, mis. setelah disimpan.
  const values = useMemo(() => toFormValues(user), [user]);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, dirtyFields, isDirty },
  } = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    values,
  });

  const payloadPreview = toChangedPayload(watch(), dirtyFields);
  const hasChanges = Object.keys(payloadPreview).length > 0;

  const onSubmit = (formValues: FormSchemaType) => {
    mutate(
      { id: String(user.id), payload: toChangedPayload(formValues, dirtyFields) },
      { onError: (error) => setServerErrors(error, setError) }
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <UIFormField isRequired error={errors.name?.message} label="Nama">
            <BaseTextInput autoComplete="off" name="name" registration={register("name")} />
          </UIFormField>
          <UIFormField isRequired error={errors.email?.message} label="Email">
            <BaseTextInput autoComplete="off" name="email" registration={register("email")} type="email" />
          </UIFormField>
          <UIFormField error={errors.password?.message} helperText="Kosongkan jika tidak diganti" label="Password baru">
            <BaseTextInput autoComplete="new-password" name="password" registration={register("password")} type="password" />
          </UIFormField>
          <UIFormField isRequired error={errors.role?.message} label="Role">
            <NativeSelect.Root>
              <NativeSelect.Field {...register("role")}>
                {ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </UIFormField>
          <UIFormField label="Status">
            <NativeSelect.Root>
              <NativeSelect.Field {...register("status")}>
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </UIFormField>
        </div>
        <BaseButton colorPalette="primary" disabled={!hasChanges} isLoading={isPending} loadingText="Menyimpan..." type="submit">
          Simpan perubahan
        </BaseButton>
      </form>

      <div className="flex min-w-0 flex-col gap-2">
        <StateChips values={{ isDirty, isPending, fieldBerubah: Object.keys(payloadPreview).join(", ") || "-" }} />
        <JsonPreview label="Payload yang akan dikirim (hanya field yang berubah)" value={payloadPreview} />
      </div>
    </div>
  );
};

/** 1. Pilih user → muat detail → edit → simpan. */
const EditUserExample = () => {
  const [pickedId, setPickedId] = useState("");
  const { data: list } = useUsers(firstPage(10));
  const selectedId = pickedId || String(list?.data.data[0]?.id ?? "");
  const { data: detail, error, isLoading, refetch } = useUserDetail(selectedId);

  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const { entries } = useRequestLog({
    limit: 3,
    match: (config) => config.method === "put" && config.url === `/cms/users/${selectedIdRef.current}`,
  });

  return (
    <div className="flex flex-col gap-4">
      <NativeSelect.Root className="max-w-sm" size="sm">
        <NativeSelect.Field aria-label="Pilih user" value={selectedId} onChange={(event) => setPickedId(event.target.value)}>
          {list?.data.data.map((user) => (
            <option key={user.id} value={String(user.id)}>
              #{user.id} {user.name}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>

      {isLoading || !selectedId ? (
        <BaseLoaderSpiner centered label="Memuat user..." />
      ) : error || !detail ? (
        <UIErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <EditUserForm key={detail.data.id} user={detail.data} />
      )}

      <RequestLogPanel emptyText="Ubah satu field lalu simpan untuk melihat request PUT-nya." entries={entries} />
    </div>
  );
};

/** 2. Update sebagian: cukup kirim field yang mau diubah. */
const ToggleStatusExample = () => {
  const { data, isLoading } = useUsers(firstPage(5));
  const { mutate, isPending, variables } = useUpdateUser();

  if (isLoading) return <BaseLoaderSpiner centered />;

  return (
    <DemoUserTable
      renderActions={(user) => {
        const nextStatus = user.status === "active" ? "inactive" : "active";
        return (
          <BaseButton
            isLoading={isPending && variables?.id === String(user.id)}
            size="xs"
            variant="outline"
            onClick={() => mutate({ id: String(user.id), payload: { status: nextStatus } })}
          >
            {nextStatus === "active" ? "Aktifkan" : "Nonaktifkan"}
          </BaseButton>
        );
      }}
      users={data?.data.data ?? []}
    />
  );
};

/** 3. Update massal: satu request per user, hasilnya diringkas dalam satu toast. */
const BulkUpdateExample = () => {
  const { data } = useUsers(firstPage(5));
  const { mutate, isPending } = useBulkUpdateUsers();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const users = data?.data.data ?? [];
  const selectedUsers = users.filter((user) => selectedIds.includes(user.id));

  const toggle = (id: number) =>
    setSelectedIds((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));

  const setStatus = (status: User["status"]) =>
    mutate({ users: selectedUsers, payload: { status } }, { onSuccess: () => setSelectedIds([]) });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">{selectedUsers.length} dipilih</span>
        <BaseButton disabled={!selectedUsers.length} isLoading={isPending} size="sm" onClick={() => setStatus("active")}>
          Aktifkan
        </BaseButton>
        <BaseButton
          disabled={!selectedUsers.length || isPending}
          size="sm"
          variant="outline"
          onClick={() => setStatus("inactive")}
        >
          Nonaktifkan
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
    </div>
  );
};

/* ================= HALAMAN ================= */

const DocIntegrationApiUpdate = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Form edit: muat detail, ubah, simpan"
      description={
        <>
          <code>useUpdateUser</code> menerima <code>{"{ id, payload }"}</code>. Isi form diambil dari{" "}
          <code>useUserDetail</code> lewat opsi <code>values</code>, dan hanya field yang diubah yang dikirim
          (<code>dirtyFields</code>). Setelah tersimpan, hook me-refresh cache user, sehingga form dan daftar di atas
          menampilkan data terbaru.
        </>
      }
      code={`const EditUserForm = ({ user }: { user: User }) => {
  const { mutate, isPending } = useUpdateUser();

  // values: form ikut berubah jika data user dari server berubah (mis. setelah disimpan)
  const values = useMemo(() => ({
    name: user.name,
    email: user.email,
    password: "",
    role: user.role,
    status: user.status,
  }), [user]);

  const { register, handleSubmit, setError, formState: { errors, dirtyFields, isDirty } } =
    useForm<FormSchemaType>({
      resolver: zodResolver(formSchema),
      values,
      // Opsional: pertahankan ketikan user saat data server ter-refresh di belakang layar
      // resetOptions: { keepDirtyValues: true },
    });

  const onSubmit = (formValues: FormSchemaType) => {
    // Kirim hanya field yang diubah. Password kosong = tidak diganti.
    const payload: UpdateUserPayload = {};
    if (dirtyFields.name) payload.name = formValues.name;
    if (dirtyFields.email) payload.email = formValues.email;
    if (dirtyFields.role) payload.role = formValues.role;
    if (dirtyFields.status) payload.status = formValues.status;
    if (formValues.password) payload.password = formValues.password;

    mutate(
      { id: String(user.id), payload },
      {
        onSuccess: () => navigate("/users/list"),
        onError: (error) => setServerErrors(error, setError),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* field sama seperti form create */}
      <BaseButton type="submit" disabled={!isDirty} isLoading={isPending}>Simpan perubahan</BaseButton>
    </form>
  );
};

// Pemakaian: key memastikan form dibuat ulang saat berpindah user
const { data } = useUserDetail(id);
{data && <EditUserForm key={data.data.id} user={data.data} />}`}
    >
      <EditUserExample />
    </DocExample>

    <DocExample
      title="2. Update sebagian (tanpa form)"
      description={
        <>
          <code>UpdateUserPayload</code> adalah <code>{"Partial<CreateUserPayload>"}</code>, jadi cukup kirim field
          yang berubah. Cocok untuk tombol cepat seperti aktif/nonaktif. <code>variables</code> dipakai untuk menandai
          baris mana yang sedang diproses.
        </>
      }
      code={`const { mutate, isPending, variables } = useUpdateUser();

<Button
  loading={isPending && variables?.id === String(user.id)}
  onClick={() =>
    mutate({
      id: String(user.id),
      payload: { status: user.status === "active" ? "inactive" : "active" },
    })
  }
>
  {user.status === "active" ? "Nonaktifkan" : "Aktifkan"}
</Button>

// Request: PUT /cms/users/12   body: { "status": "inactive" }`}
    >
      <ToggleStatusExample />
    </DocExample>

    <DocExample
      title="3. Update massal (bulk)"
      description={
        <>
          <code>useBulkUpdateUsers</code> mengirim satu request per user (maksimal 5 bersamaan) lewat{" "}
          <code>runForEach</code>. Satu user yang gagal tidak menghentikan yang lain; hasilnya diringkas dalam satu
          toast, mis. "4 of 5 users updated".
        </>
      }
      code={`const { mutate, isPending } = useBulkUpdateUsers();

mutate(
  { users: selectedUsers, payload: { status: "inactive" } },
  { onSuccess: () => clearSelection() }
);

// Di AppDataTable, pakai sebagai bulkActions:
const bulkActions: BulkAction<User>[] = [
  {
    label: "Deactivate",
    onClick: (users, clearSelection) =>
      mutate({ users, payload: { status: "inactive" } }, { onSuccess: clearSelection }),
  },
];

// Jika backend punya endpoint massal, cukup ganti mutationFn di hook:
mutationFn: ({ users, payload }) =>
  api.put("/cms/users/bulk", { ids: users.map((u) => u.id), ...payload }),`}
    >
      <BulkUpdateExample />
    </DocExample>

    <DocExample
      title="4. PUT atau PATCH?"
      description={
        <>
          <code>createCrudService</code> memakai <code>PUT</code>. Jika backend memakai <code>PATCH</code> untuk
          update sebagian, tambahkan method sendiri di service tanpa mengubah yang lain.
        </>
      }
      code={`// services/user.service.ts
export const userService = {
  ...createCrudService<User, CreateUserPayload, UpdateUserPayload>(PATH),

  patch: async (id: string, payload: UpdateUserPayload) => {
    const { data } = await api.patch<ApiResponse<User>>(\`\${PATH}/\${id}\`, payload);
    return data;
  },
};

// hooks/api/users/mutations.ts
export function usePatchUser() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload }) =>
      userService.patch(id, payload),
    ...useUserMutationOptions("User updated"),
  });
}`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <strong>PUT</strong>: secara konvensi mengganti seluruh data. Di Laravel, keduanya biasanya diarahkan ke
          method <code>update</code> yang sama.
        </li>
        <li>
          <strong>PATCH</strong>: mengubah sebagian field.
        </li>
        <li>
          Update yang membawa file harus memakai <code>POST</code> + <code>_method=PUT</code>. Lihat halaman{" "}
          <strong>Send Form Data</strong>.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocIntegrationApiUpdate;
