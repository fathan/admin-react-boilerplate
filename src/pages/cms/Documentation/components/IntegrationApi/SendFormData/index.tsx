import { NativeSelect, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { toaster } from "@/components/ui/toaster";
import { useCreateUser, userKeys } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { postFormData } from "@/services/api";
import type { ApiResponse } from "@/types/api.types";
import type { CreateUserPayload, User } from "@/types/user.types";
import { getErrorMessage } from "@/utils/error.utils";
import { setServerErrors } from "@/utils/form.utils";
import { objectToFormData } from "@/utils/global.utils";
import { DEMO_ROLES, describeFormData, makeSampleUser } from "../Shared/demoData";
import { FormDataTable } from "../Shared/FormDataTable";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { formSchema, uploadFormSchema, type FormSchemaType, type UploadFormSchemaType } from "./formSchema";

/* ================= DATA ================= */

const isCreateRequest = (config: { url?: string; method?: string }) =>
  config.method === "post" && config.url === "/cms/users";

const RULE_ROWS: DocPropsRow[] = [
  { name: "string", type: '"Budi"', defaultValue: '"Budi"', note: "Dikirim apa adanya." },
  { name: "number", type: "30", defaultValue: '"30"', note: "Menjadi string. Laravel tetap menerimanya untuk aturan integer/numeric." },
  { name: "boolean", type: "true / false", defaultValue: '"1" / "0"', note: 'Aturan boolean Laravel menolak "true"/"false", jadi diubah ke 1/0.' },
  { name: "null / undefined", type: "null", defaultValue: "dilewati", note: "Key tidak dikirim sama sekali." },
  { name: "array", type: '["a", "b"]', defaultValue: "tags[]=a, tags[]=b", note: "PHP hanya mengambil nilai terakhir dari key yang berulang, jadi pakai key[]." },
  { name: "array kosong", type: "[]", defaultValue: "dilewati", note: "Key tidak terkirim. Jika backend butuh tahu daftarnya dikosongkan, kirim penanda lain." },
  { name: "File", type: "File", defaultValue: "file", note: "Dikirim sebagai file. Dibaca dengan $request->file('avatar')." },
  { name: "File[]", type: "File[]", defaultValue: "documents[]=file", note: "Satu entri per file." },
  { name: "Date", type: "Date", defaultValue: "teks lokal ❌", note: 'Ubah dulu, mis. format(date, "yyyy-MM-dd").' },
  { name: "objek bertingkat", type: "{ city }", defaultValue: '"[object Object]" ❌', note: "Ratakan dulu (address_city) atau kirim JSON.stringify(objek)." },
];

const RULES_SAMPLE = {
  name: "Budi",
  age: 30,
  is_active: true,
  is_admin: false,
  note: null,
  tags: ["admin", "editor"],
  empty_list: [],
  avatar: new File(["contoh"], "avatar.png", { type: "image/png" }),
  birth_date: "1996-05-17",
};

/* ================= HOOK DEMO ================= */

type CreateUserWithFilesPayload = CreateUserPayload & {
  avatar: File;
  documents: File[];
  receive_newsletter: boolean;
};

/**
 * Sama polanya dengan hook di `hooks/api/users`. Di proyek sungguhan, `mutationFn` memanggil
 * service (`userService.createWithFiles`), bukan `postFormData` langsung.
 */
const useCreateUserWithFiles = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateUserWithFilesPayload) => {
      const { data } = await postFormData<ApiResponse<User>>("/cms/users", { ...payload });
      return data;
    },
    onSuccess: (response) => {
      toaster.create({ title: response.message, type: "success" });
      void queryClient.invalidateQueries({ queryKey: userKeys.all });
    },
    onError: (error) => {
      toaster.create({ title: getErrorMessage(error), type: "error" });
    },
  });
};

/* ================= CONTOH KECIL ================= */

const RoleSelect = ({ registration }: { registration: UseFormRegisterReturn }) => (
  <NativeSelect.Root>
    <NativeSelect.Field {...registration}>
      {DEMO_ROLES.map((role) => (
        <option key={role} value={role}>
          {role}
        </option>
      ))}
    </NativeSelect.Field>
    <NativeSelect.Indicator />
  </NativeSelect.Root>
);

/** 1. Payload biasa dikirim sebagai FormData cukup dengan `asFormData: true`. */
const SendFormDataExample = () => {
  const { mutate, isPending } = useCreateUser({ asFormData: true });
  const { entries } = useRequestLog({ match: isCreateRequest, limit: 3 });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormSchemaType>({
    resolver: zodResolver(formSchema),
    defaultValues: makeSampleUser(),
  });

  const onSubmit = (values: FormSchemaType) => {
    mutate(values, {
      onSuccess: () => reset(makeSampleUser()),
      onError: (error) => setServerErrors(error, setError),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        <UIFormField isRequired error={errors.name?.message} label="Nama">
          <BaseTextInput name="name" registration={register("name")} />
        </UIFormField>
        <UIFormField isRequired error={errors.email?.message} label="Email">
          <BaseTextInput name="email" registration={register("email")} type="email" />
        </UIFormField>
        <UIFormField isRequired error={errors.password?.message} label="Password">
          <BaseTextInput name="password" registration={register("password")} type="password" />
        </UIFormField>
        <UIFormField isRequired error={errors.role?.message} label="Role">
          <RoleSelect registration={register("role")} />
        </UIFormField>
        <BaseButton colorPalette="primary" isLoading={isPending} type="submit">
          Kirim sebagai FormData
        </BaseButton>
      </form>

      <RequestLogPanel entries={entries} />
    </div>
  );
};

/** 2. Upload satu foto + beberapa dokumen bersama field biasa. */
const UploadExample = () => {
  const { mutate, isPending } = useCreateUserWithFiles();
  const { entries } = useRequestLog({ match: isCreateRequest, limit: 3 });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UploadFormSchemaType>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: { ...makeSampleUser(), documents: [], receive_newsletter: true },
  });

  const onSubmit = (values: UploadFormSchemaType) => {
    mutate(values, {
      onSuccess: () => reset({ ...makeSampleUser(), avatar: undefined, documents: [], receive_newsletter: true }),
      onError: (error) => setServerErrors(error, setError),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <form noValidate onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
        <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
          <UIFormField isRequired error={errors.name?.message} label="Nama">
            <BaseTextInput name="name" registration={register("name")} />
          </UIFormField>
          <UIFormField isRequired error={errors.email?.message} label="Email">
            <BaseTextInput name="email" registration={register("email")} type="email" />
          </UIFormField>
        </div>
        <UIFormField isRequired error={errors.avatar?.message} helperText="Gambar, maks. 2 MB" label="Foto">
          <BaseFileUpload showPreview accept="image/*" control={control} name="avatar" />
        </UIFormField>
        <UIFormField error={errors.documents?.message} helperText="Opsional, maks. 3 file PDF" label="Dokumen">
          <BaseFileUpload multiple accept="application/pdf" control={control} name="documents" />
        </UIFormField>
        <label className="mb-4 flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("receive_newsletter")} />
          Terima newsletter (boolean → "1" / "0")
        </label>
        <BaseButton colorPalette="primary" isLoading={isPending} loadingText="Mengunggah..." type="submit">
          Upload
        </BaseButton>
      </form>

      <RequestLogPanel emptyText="Pilih foto lalu tekan Upload untuk melihat isi FormData-nya." entries={entries} />
    </div>
  );
};

/** 3. Hasil objectToFormData untuk berbagai tipe nilai. */
const RulesPreviewExample = () => (
  <FormDataTable caption="objectToFormData(RULES_SAMPLE)" entries={describeFormData(objectToFormData(RULES_SAMPLE))} />
);

/* ================= HALAMAN ================= */

const DocIntegrationApiSendFormData = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. Kirim FormData lewat hook"
      description={
        <>
          Cukup tambahkan <code>{"{ asFormData: true }"}</code>. Hook memanggil <code>userService.createFormData</code>,
          yang mengirim payload lewat <code>postFormData</code> sebagai <code>multipart/form-data</code>. Bandingkan
          panel request di kanan dengan contoh di halaman Send Json Data.
        </>
      }
      code={`const { mutate, isPending } = useCreateUser({ asFormData: true });

mutate(values, {
  onSuccess: () => reset(),
  onError: (error) => setServerErrors(error, setError),
});

// hooks/api/users/mutations.ts
export function useCreateUser({ asFormData = false } = {}) {
  return useMutation({
    mutationFn: (payload: CreateUserPayload) =>
      asFormData ? userService.createFormData(payload) : userService.create(payload),
    ...useUserMutationOptions("User created"),
  });
}

// services/user.service.ts
createFormData: async (payload: CreateUserPayload) => {
  const { data } = await postFormData<ApiResponse<User>>(PATH, { ...payload });
  return data;
},

// services/api.ts
export const postFormData = <T>(path: string, payload: Record<string, unknown>) =>
  api.post<T>(path, objectToFormData(payload), {
    headers: { "Content-Type": "multipart/form-data" },
  });`}
    >
      <SendFormDataExample />
    </DocExample>

    <DocExample
      title="2. Upload file (satu foto + beberapa dokumen)"
      description={
        <>
          File dari <code>BaseFileUpload</code> masuk ke nilai form sebagai <code>File</code> (single) atau{" "}
          <code>File[]</code> (multiple), lalu dikirim bersama field lain dalam satu request. Validasi ukuran dan
          jumlah file di zod, dan tetap validasi ulang di backend.
        </>
      }
      code={`// 1. types/user.types.ts
export interface CreateUserWithFilesPayload extends CreateUserPayload {
  avatar: File;
  documents: File[];
  receive_newsletter: boolean;
}

// 2. services/user.service.ts
createWithFiles: async (payload: CreateUserWithFilesPayload) => {
  const { data } = await postFormData<ApiResponse<User>>(PATH, { ...payload });
  return data;
},

// 3. hooks/api/users/mutations.ts
export function useCreateUserWithFiles() {
  return useMutation({
    mutationFn: userService.createWithFiles,
    ...useUserMutationOptions("User created"),
  });
}

// 4. formSchema.ts
avatar: z.instanceof(File, { message: "Pilih foto" })
  .refine((file) => file.size <= 2 * 1024 * 1024, "Ukuran foto maksimal 2 MB"),
documents: z.array(z.instanceof(File)).max(3, "Maksimal 3 dokumen"),

// 5. Komponen
<UIFormField label="Foto" error={errors.avatar?.message}>
  <BaseFileUpload name="avatar" control={control} accept="image/*" showPreview />
</UIFormField>
<UIFormField label="Dokumen" error={errors.documents?.message}>
  <BaseFileUpload name="documents" control={control} accept="application/pdf" multiple />
</UIFormField>

const { mutate, isPending } = useCreateUserWithFiles();
mutate(values, { onError: (error) => setServerErrors(error, setError) });

// Backend (Laravel)
// $request->validate([
//   'avatar' => 'required|image|max:2048',
//   'documents' => 'array|max:3',
//   'documents.*' => 'file|mimes:pdf',
//   'receive_newsletter' => 'boolean',
// ]);
// $request->file('avatar')->store('avatars');`}
    >
      <UploadExample />
    </DocExample>

    <DocExample
      title="3. Aturan objectToFormData"
      description={
        <>
          FormData hanya menyimpan string dan file, jadi <code>objectToFormData</code> (
          <code>utils/global.utils.ts</code>) mengubah setiap nilai ke format yang dibaca Laravel. Tabel di bawah
          adalah hasil sungguhan dari objek contoh.
        </>
      }
      code={`const RULES_SAMPLE = {
  name: "Budi",
  age: 30,
  is_active: true,
  is_admin: false,
  note: null,
  tags: ["admin", "editor"],
  empty_list: [],
  avatar: new File(["contoh"], "avatar.png", { type: "image/png" }),
  birth_date: "1996-05-17",   // Date sudah diubah ke string lebih dulu
};

objectToFormData(RULES_SAMPLE);
// name=Budi, age=30, is_active=1, is_admin=0, tags[]=admin, tags[]=editor, avatar=<file>, birth_date=1996-05-17
// note dan empty_list tidak dikirim`}
    >
      <RulesPreviewExample />
      <DocPropsTable caption="Nilai di payload → yang dikirim (kolom Default)" rows={RULE_ROWS} />
    </DocExample>

    <DocExample
      title="4. Update dengan file: POST + _method=PUT"
      description={
        <>
          PHP tidak membaca body <code>multipart/form-data</code> pada request <code>PUT</code>/<code>PATCH</code>,
          sehingga file dan field-nya kosong di Laravel. Solusinya: kirim <code>POST</code> dengan field{" "}
          <code>_method=PUT</code>. Laravel menganggapnya PUT, jadi route <code>Route::put</code> tetap dipakai.
        </>
      }
      code={`// services/user.service.ts
updateFormData: async (id: string, payload: UpdateUserPayload & { avatar?: File }) => {
  const { data } = await postFormData<ApiResponse<User>>(\`\${PATH}/\${id}\`, {
    ...payload,
    _method: "PUT", // method spoofing Laravel
  });
  return data;
},

// hooks/api/users/mutations.ts
export function useUpdateUser({ asFormData = false } = {}) {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUserPayload & { avatar?: File } }) =>
      asFormData ? userService.updateFormData(id, payload) : userService.update(id, payload),
    ...useUserMutationOptions("User updated"),
  });
}

// Komponen: avatar hanya dikirim jika user memilih file baru
const { mutate } = useUpdateUser({ asFormData: true });
mutate({ id: String(user.id), payload: { name, avatar: newAvatar ?? undefined } });

// Request: POST /cms/users/12   (multipart)  _method=PUT, name=..., avatar=<file>`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Nilai <code>undefined</code> tidak dikirim, jadi avatar lama tetap dipakai jika user tidak memilih file baru.
        </li>
        <li>
          Untuk menghapus file, kirim penanda eksplisit, mis. <code>remove_avatar: true</code> (terkirim sebagai{" "}
          <code>"1"</code>).
        </li>
        <li>
          API tiruan di <code>src/mocks</code> belum punya endpoint ini. Tambahkan handler{" "}
          <code>{"http.post(`${API_URL}/cms/users/:id`, ...)"}</code> jika ingin mencobanya tanpa backend.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="5. Progress upload dan timeout"
      description={
        <>
          Instance <code>api</code> membatalkan request setelah 10 detik. Untuk file besar, naikkan{" "}
          <code>timeout</code> khusus request itu, dan tampilkan progres lewat <code>onUploadProgress</code>.
        </>
      }
      code={`// services/api.ts: izinkan config tambahan
export const postFormData = <T>(
  path: string,
  payload: Record<string, unknown>,
  config?: AxiosRequestConfig
) =>
  api.post<T>(path, objectToFormData(payload), {
    ...config,
    headers: { "Content-Type": "multipart/form-data", ...config?.headers },
  });

// services/user.service.ts
uploadAvatar: async (id: string, file: File, onProgress?: (percent: number) => void) => {
  const { data } = await postFormData<ApiResponse<User>>(
    \`\${PATH}/\${id}/avatar\`,
    { avatar: file },
    {
      timeout: 60_000,
      onUploadProgress: (event) => onProgress?.(Math.round((event.loaded / (event.total ?? 1)) * 100)),
    }
  );
  return data;
},

// Komponen
const [progress, setProgress] = useState(0);
const { mutate, isPending } = useMutation({
  mutationFn: (file: File) => userService.uploadAvatar(String(user.id), file, setProgress),
  onSettled: () => setProgress(0),
});

{isPending && <BaseProgressBar value={progress} />}`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Saat API tiruan aktif, request dijawab di dalam halaman sehingga progres bisa langsung 100% atau tidak
          muncul. Uji progres dengan backend asli.
        </li>
        <li>
          Batas ukuran file aplikasi ada di <code>VITE_MAX_UPLOAD_MB</code>; samakan dengan batas di backend.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="6. Menyusun FormData sendiri"
      description={
        <>
          Jika butuh kendali penuh (urutan key, nama key khusus, objek dikirim sebagai JSON string), susun{" "}
          <code>FormData</code> sendiri lalu kirim dengan <code>api.post</code>. Jangan isi boundary secara manual;
          browser yang menambahkannya.
        </>
      }
      code={`const formData = new FormData();
formData.append("name", values.name);
formData.append("avatar", values.avatar);
values.documents.forEach((file) => formData.append("documents[]", file));
formData.append("is_active", values.isActive ? "1" : "0");
formData.append("meta", JSON.stringify({ source: "web", tags: values.tags })); // backend: json_decode

const { data } = await api.post<ApiResponse<User>>("/cms/users", formData, {
  headers: { "Content-Type": "multipart/form-data" },
});

// Melihat isi FormData saat debugging (console.log(formData) selalu tampil kosong)
for (const [key, value] of formData.entries()) console.log(key, value);`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Untuk kasus biasa, <code>postFormData</code> lebih aman karena aturan array dan boolean sudah ditangani.
        </li>
        <li>
          Panel request di halaman ini memakai cara yang sama dengan <code>formData.entries()</code> untuk menampilkan
          isinya.
        </li>
      </ul>
    </DocExample>
  </Stack>
);

export default DocIntegrationApiSendFormData;
