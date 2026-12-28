import { useState } from "react";
import { NativeSelect, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormReturn } from "react-hook-form";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { useCreateUser } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { getErrorMessage } from "@/utils/error.utils";
import { setServerErrors } from "@/utils/form.utils";
import { DEMO_ROLES, TAKEN_EMAIL, makeSampleUser } from "../Shared/demoData";
import { JsonPreview } from "../Shared/JsonPreview";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { StateChips } from "../Shared/StateChips";
import { formSchema, type FormSchemaType } from "./formSchema";

/* ================= DATA ================= */

const isCreateRequest = (config: { url?: string; method?: string }) =>
  config.method === "post" && config.url === "/cms/users";

const CALLBACK_ROWS: DocPropsRow[] = [
  { name: "1. hook onSuccess", type: "mutations.ts", note: "Toast \"User created\" + invalidateQueries(userKeys.all). Selalu berjalan." },
  { name: "2. mutate onSuccess", type: "komponen", note: "Langkah khusus halaman: pindah halaman, tutup dialog, reset form." },
  { name: "1. hook onError", type: "mutations.ts", note: "Toast berisi getErrorMessage(error). Selalu berjalan." },
  { name: "2. mutate onError", type: "komponen", note: "Mis. setServerErrors untuk menampilkan error 422 di field." },
  { name: "mutate onSettled", type: "komponen", note: "Berjalan setelah sukses maupun gagal." },
];

const RESULT_ROWS: DocPropsRow[] = [
  { name: "mutate(payload, options?)", type: "void", note: "Jalankan request. Error ditangani lewat onError, tidak dilempar." },
  { name: "mutateAsync(payload)", type: "Promise<ApiResponse<User>>", note: "Sama, tetapi bisa di-await. Error dilempar, jadi wajib try/catch." },
  { name: "isPending", type: "boolean", note: "true selama request berjalan. Pakai untuk loading dan menonaktifkan tombol submit." },
  { name: "isSuccess / isError", type: "boolean", note: "Hasil pemanggilan terakhir." },
  { name: "status", type: '"idle" | "pending" | "success" | "error"', note: "Gabungan keadaan di atas." },
  { name: "data", type: "ApiResponse<User> | undefined", note: "Response pemanggilan terakhir yang sukses." },
  { name: "error", type: "ApiError | null", note: "Error pemanggilan terakhir yang gagal." },
  { name: "variables", type: "CreateUserPayload | undefined", note: "Payload pemanggilan terakhir." },
  { name: "reset()", type: "() => void", note: "Kembalikan ke status idle dan hapus data/error." },
];

/* ================= CONTOH KECIL ================= */

type FieldsProps = {
  form: UseFormReturn<FormSchemaType>;
};

/** Field form user yang dipakai di contoh 1. */
const UserFields = ({ form: { register, formState } }: FieldsProps) => (
  <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
    <UIFormField isRequired error={formState.errors.name?.message} label="Nama">
      <BaseTextInput autoComplete="off" name="name" registration={register("name")} />
    </UIFormField>
    <UIFormField isRequired error={formState.errors.email?.message} label="Email">
      <BaseTextInput autoComplete="off" name="email" registration={register("email")} type="email" />
    </UIFormField>
    <UIFormField isRequired error={formState.errors.password?.message} helperText="Minimal 8 karakter" label="Password">
      <BaseTextInput autoComplete="new-password" name="password" registration={register("password")} type="password" />
    </UIFormField>
    <UIFormField isRequired error={formState.errors.role?.message} label="Role">
      <NativeSelect.Root>
        <NativeSelect.Field {...register("role")}>
          {DEMO_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </NativeSelect.Field>
        <NativeSelect.Indicator />
      </NativeSelect.Root>
    </UIFormField>
  </div>
);

/** 1. Form lengkap: validasi zod, isPending, reset setelah sukses, error 422 ke field. */
const CreateFormExample = () => {
  const { mutate, isPending, data } = useCreateUser();
  const { entries } = useRequestLog({ match: isCreateRequest, limit: 3 });

  const form = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: makeSampleUser(),
  });

  const onSubmit = (values: FormSchemaType) => {
    mutate(values, {
      onSuccess: () => form.reset(makeSampleUser()),
      onError: (error) => setServerErrors(error, form.setError),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <form noValidate onSubmit={(event) => void form.handleSubmit(onSubmit)(event)}>
        <UserFields form={form} />
        <div className="flex flex-wrap gap-2">
          <BaseButton colorPalette="primary" isLoading={isPending} loadingText="Menyimpan..." type="submit">
            Simpan user
          </BaseButton>
          <BaseButton disabled={isPending} variant="outline" onClick={() => form.reset(makeSampleUser())}>
            Isi data contoh baru
          </BaseButton>
          <BaseButton
            colorPalette="red"
            disabled={isPending}
            variant="ghost"
            onClick={() => form.setValue("email", TAKEN_EMAIL, { shouldDirty: true })}
          >
            Pakai email terdaftar (uji 422)
          </BaseButton>
        </div>
      </form>

      <div className="flex min-w-0 flex-col gap-3">
        <JsonPreview
          emptyText="Kosong: belum submit, atau submit terakhir gagal."
          label="data (response submit terakhir)"
          value={data}
        />
        <RequestLogPanel entries={entries} />
      </div>
    </div>
  );
};

/** 2. Error validasi dari server (422) tampil di field-nya. */
const ServerValidationExample = () => {
  const { mutate, isPending } = useCreateUser();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<{ email: string }>({ defaultValues: { email: TAKEN_EMAIL } });

  const onSubmit = ({ email }: { email: string }) => {
    mutate(
      { ...makeSampleUser(), email },
      { onError: (error) => setServerErrors(error, setError) }
    );
  };

  return (
    <form className="flex max-w-md flex-col" noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
      <UIFormField
        error={errors.email?.message}
        helperText="Email lain akan berhasil dan membuat user baru."
        label="Email"
      >
        <BaseTextInput name="email" registration={register("email")} type="email" />
      </UIFormField>
      <BaseButton colorPalette="primary" isLoading={isPending} type="submit">
        Kirim
      </BaseButton>
    </form>
  );
};

/** 3. Urutan callback: hook dulu, lalu yang diberikan saat memanggil mutate. */
const CallbackOrderExample = () => {
  const { mutate, isPending } = useCreateUser();
  const [log, setLog] = useState<string[]>([]);

  const write = (line: string) =>
    setLog((previous) => [...previous, `${new Date().toLocaleTimeString("id-ID")}  ${line}`]);

  const run = (shouldFail: boolean) => {
    setLog([]);
    write("mutate() dipanggil");
    mutate(shouldFail ? { ...makeSampleUser(), email: TAKEN_EMAIL } : makeSampleUser(), {
      onSuccess: (response) => write(`onSuccess (komponen): "${response.message}"`),
      onError: (error) => write(`onError (komponen): "${getErrorMessage(error)}"`),
      onSettled: () => write("onSettled (komponen): selesai"),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <BaseButton isLoading={isPending} size="sm" onClick={() => run(false)}>
          Jalankan (sukses)
        </BaseButton>
        <BaseButton colorPalette="red" disabled={isPending} size="sm" variant="outline" onClick={() => run(true)}>
          Jalankan (gagal 422)
        </BaseButton>
      </div>
      <pre className="min-h-20 rounded-lg bg-gray-50 p-3 text-xs dark:bg-white/5">
        {log.length ? log.join("\n") : "Log callback muncul di sini. Toast berasal dari callback di dalam hook."}
      </pre>
    </div>
  );
};

/** 4. mutateAsync: tunggu hasilnya dengan await. */
const MutateAsyncExample = () => {
  const { mutateAsync, isPending } = useCreateUser();
  const [result, setResult] = useState<string>();

  const createTwice = async () => {
    setResult(undefined);
    try {
      // Langkah berurutan: user kedua baru dibuat setelah user pertama berhasil.
      const first = await mutateAsync(makeSampleUser());
      const second = await mutateAsync(makeSampleUser());
      setResult(`Berhasil: #${first.data.id} ${first.data.name}, lalu #${second.data.id} ${second.data.name}`);
    } catch (error) {
      setResult(`Gagal: ${getErrorMessage(error)}`);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <BaseButton isLoading={isPending} size="sm" onClick={() => void createTwice()}>
        Buat 2 user berurutan
      </BaseButton>
      {result && <p className="text-sm">{result}</p>}
    </div>
  );
};

/** 5. Semua status mutation, berubah langsung saat tombol ditekan. */
const MutationStateExample = () => {
  const { mutate, reset, status, isIdle, isPending, isSuccess, isError, data, error, variables } = useCreateUser();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <BaseButton disabled={isPending} size="sm" onClick={() => mutate(makeSampleUser())}>
          mutate (sukses)
        </BaseButton>
        <BaseButton
          colorPalette="red"
          disabled={isPending}
          size="sm"
          variant="outline"
          onClick={() => mutate({ ...makeSampleUser(), email: TAKEN_EMAIL })}
        >
          mutate (gagal)
        </BaseButton>
        <BaseButton disabled={isPending} size="sm" variant="ghost" onClick={reset}>
          reset()
        </BaseButton>
      </div>
      <StateChips values={{ status, isIdle, isPending, isSuccess, isError }} />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <JsonPreview emptyText="undefined" label="variables" value={variables} />
        <JsonPreview emptyText="undefined" label="data" value={data} />
        <JsonPreview emptyText="null" label="error" value={error ?? undefined} />
      </div>
    </div>
  );
};

/* ================= HALAMAN ================= */

const DocIntegrationApiCreate = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Form create lengkap"
      description={
        <>
          Pola standar: validasi di browser dengan zod, kirim dengan <code>mutate</code>, tombol memakai{" "}
          <code>isPending</code>, form dikosongkan setelah sukses, dan error 422 dari server ditampilkan di field-nya.
          Toast sukses/gagal dan refresh daftar user sudah diurus oleh hook.
        </>
      }
      code={`// formSchema.ts
export const formSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi"),
  email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(8, "Password minimal 8 karakter"),
  role: z.enum(["admin", "editor", "viewer"], { message: "Pilih role" }),
});
export type FormSchemaType = z.infer<typeof formSchema>;

// CreateUserForm.tsx
const CreateUserForm = () => {
  const navigate = useNavigate();
  const { mutate, isPending } = useCreateUser();

  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "", role: "viewer" },
  });

  const onSubmit = (values: FormSchemaType) => {
    mutate(values, {
      onSuccess: () => {
        reset();                    // atau: navigate("/users/list")
      },
      onError: (error) => setServerErrors(error, setError), // 422 → pesan di field
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <UIFormField label="Nama" isRequired error={errors.name?.message}>
        <BaseTextInput name="name" registration={register("name")} />
      </UIFormField>
      <UIFormField label="Email" isRequired error={errors.email?.message}>
        <BaseTextInput name="email" type="email" registration={register("email")} />
      </UIFormField>
      {/* password dan role sama polanya */}

      <BaseButton type="submit" isLoading={isPending} loadingText="Menyimpan...">
        Simpan user
      </BaseButton>
    </form>
  );
};`}
    >
      <CreateFormExample />
    </DocExample>

    <DocExample
      title="2. Error validasi dari server (422)"
      description={
        <>
          Beberapa aturan hanya diketahui server, misalnya email yang sudah dipakai. Laravel membalas 422 dengan{" "}
          <code>{"errors: { email: [\"...\"] }"}</code>. <code>setServerErrors</code> memasang pesan itu ke field yang
          namanya sama, lalu memfokuskan field pertama yang salah. Tekan Kirim dengan email bawaan.
        </>
      }
      code={`import { setServerErrors } from "@/utils/form.utils";

const { setError } = useForm<FormSchemaType>(...);

mutate(values, {
  onError: (error) => setServerErrors(error, setError),
});

// Nama field di form harus sama dengan key dari server:
// errors: { email: [...] }       → field "email"
// errors: { "address.city": [...] } → field "address.city" (nested)`}
    >
      <ServerValidationExample />
    </DocExample>

    <DocExample
      title="3. Callback di hook dan saat memanggil mutate"
      description={
        <>
          Ada dua tempat callback. Callback di dalam hook (<code>hooks/api/users/mutations.ts</code>) selalu berjalan
          dan berlaku di semua halaman. Callback yang dioper ke <code>mutate</code> khusus untuk halaman itu, dan
          berjalan setelah callback hook. Callback di <code>mutate</code> tidak berjalan jika komponen sudah dilepas.
        </>
      }
      code={`// Di hook: berlaku di mana pun hook dipakai
export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      toaster.create({ title: "User created", type: "success" });
      queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error) => toaster.create({ title: getErrorMessage(error), type: "error" }),
  });
}

// Di komponen: hanya untuk halaman ini
mutate(payload, {
  onSuccess: (response) => navigate(\`/users/detail/\${response.data.id}\`),
  onError: (error) => setServerErrors(error, setError),
  onSettled: () => setDialogOpen(false),
});`}
    >
      <CallbackOrderExample />
      <DocPropsTable caption="Urutan dan pembagian tugas" rows={CALLBACK_ROWS} />
    </DocExample>

    <DocExample
      title="4. mutateAsync: menunggu hasil dengan await"
      description={
        <>
          Pakai <code>mutateAsync</code> jika langkah berikutnya butuh hasil request, misalnya membuat data lalu
          mengunggah file ke ID barunya. Berbeda dengan <code>mutate</code>, error-nya dilempar, jadi wajib dibungkus{" "}
          <code>try/catch</code>. Untuk submit form biasa, <code>mutate</code> sudah cukup.
        </>
      }
      code={`const { mutateAsync, isPending } = useCreateUser();

const createTwice = async () => {
  try {
    const first = await mutateAsync(payloadA);   // ApiResponse<User>
    const second = await mutateAsync(payloadB);  // baru berjalan setelah first berhasil
    console.log(first.data.id, second.data.id);
  } catch (error) {
    // Toast dari hook tetap muncul; di sini cukup urus langkah halaman
    console.error(getErrorMessage(error));
  }
};

<Button loading={isPending} onClick={() => void createTwice()}>Buat 2 user</Button>`}
    >
      <MutateAsyncExample />
    </DocExample>

    <DocExample
      title="5. Status mutation"
      description={
        <>
          Setiap pemanggilan <code>useCreateUser()</code> punya status sendiri. Status menyimpan hasil pemanggilan
          terakhir sampai <code>reset()</code> dipanggil atau komponen dilepas.
        </>
      }
      code={`const { mutate, reset, status, isPending, isSuccess, isError, data, error, variables } = useCreateUser();

{isSuccess && <Alert status="success">User {data.data.name} dibuat</Alert>}
{isError && <Alert status="error">{getErrorMessage(error)}</Alert>}

<Button onClick={reset}>Tutup pesan</Button>`}
    >
      <MutationStateExample />
      <DocPropsTable caption="Nilai yang dikembalikan useCreateUser" rows={RESULT_ROWS} />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiCreate;
