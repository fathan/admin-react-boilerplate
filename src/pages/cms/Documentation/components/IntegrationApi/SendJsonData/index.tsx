import { NativeSelect, Stack } from "@chakra-ui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import BaseButton from "@/components/shared/atoms/BaseButton";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIFormField from "@/components/shared/molecules/UIFormField";
import { useCreateUser } from "@/hooks/api/users";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { api } from "@/services/api";
import { objectToFormData } from "@/utils/global.utils";
import { setServerErrors } from "@/utils/form.utils";
import { DEMO_ROLES, describeFormData, makeSampleUser } from "../Shared/demoData";
import { FormDataTable } from "../Shared/FormDataTable";
import { JsonPreview } from "../Shared/JsonPreview";
import { MockNotice } from "../Shared/MockNotice";
import { RequestLogPanel, useRequestLog } from "../Shared/RequestLog";
import { formSchema, type FormSchemaType } from "./formSchema";

/* ================= DATA ================= */

/** Payload contoh dengan berbagai tipe data, untuk membandingkan JSON dan FormData. */
const SAMPLE_PAYLOAD = {
  name: "Budi Santoso",
  age: 30,
  is_active: true,
  tags: ["admin", "editor"],
  address: { city: "Bandung", zip: "40115" },
  note: null,
  nickname: undefined,
  birth_date: new Date("1996-05-17T00:00:00Z"),
};

const AXIOS_ROWS: DocPropsRow[] = [
  { name: "api.get(url, config?)", type: "GET", note: "Ambil data. Query string lewat config.params." },
  { name: "api.post(url, data?, config?)", type: "POST", note: "Buat data / aksi. data dikirim sebagai JSON." },
  { name: "api.put(url, data?, config?)", type: "PUT", note: "Ganti / update data." },
  { name: "api.patch(url, data?, config?)", type: "PATCH", note: "Update sebagian." },
  { name: "api.delete(url, config?)", type: "DELETE", note: "Hapus. Jika butuh body: api.delete(url, { data: {...} })." },
];

const PARAMS_EXAMPLES: Array<{ label: string; params: Record<string, unknown> }> = [
  { label: "Nilai biasa", params: { page: 2, search: "budi santoso" } },
  { label: "undefined dan null dibuang", params: { page: 1, search: undefined, role: null } },
  { label: "Array", params: { ids: [1, 2, 3] } },
  { label: "Boolean", params: { is_active: true } },
  { label: "Date (menjadi ISO)", params: { from: new Date("2026-01-01T00:00:00Z") } },
];

/* ================= CONTOH KECIL ================= */

const isCreateRequest = (config: { url?: string; method?: string }) =>
  config.method === "post" && config.url === "/cms/users";

/** 1. Submit form sebagai JSON lewat useCreateUser (default). */
const SendJsonExample = () => {
  const { mutate, isPending } = useCreateUser();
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
        <BaseButton colorPalette="primary" isLoading={isPending} type="submit">
          Kirim sebagai JSON
        </BaseButton>
      </form>

      <RequestLogPanel entries={entries} />
    </div>
  );
};

/** 2. Objek yang sama, dikirim sebagai JSON dan sebagai FormData. */
const JsonVsFormDataExample = () => (
  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
    <JsonPreview label="JSON.stringify(payload) — yang dikirim api.post" value={JSON.parse(JSON.stringify(SAMPLE_PAYLOAD))} />
    <FormDataTable caption="objectToFormData(payload) — yang dikirim postFormData" entries={describeFormData(objectToFormData(SAMPLE_PAYLOAD))} />
  </div>
);

/** 5. URL yang dibuat axios dari config.params. */
const ParamsExample = () => (
  <div className="overflow-x-auto rounded-lg border dark:border-white/10">
    <table className="w-full text-left text-sm">
      <thead>
        <tr className="border-b text-gray-500 dark:text-gray-400 dark:border-white/10">
          <th className="px-3 py-2 font-medium">Kasus</th>
          <th className="px-3 py-2 font-medium">params</th>
          <th className="px-3 py-2 font-medium">URL hasil api.getUri</th>
        </tr>
      </thead>
      <tbody>
        {PARAMS_EXAMPLES.map(({ label, params }) => (
          <tr key={label} className="border-b align-top last:border-b-0 dark:border-white/10">
            <td className="px-3 py-2">{label}</td>
            <td className="px-3 py-2">
              <code className="text-xs">{JSON.stringify(params, (_key, value: unknown) => (value === undefined ? "undefined" : value))}</code>
            </td>
            <td className="break-all px-3 py-2">
              <code className="text-xs">{decodeURIComponent(api.getUri({ url: "/cms/users", params }).replace(api.defaults.baseURL ?? "", ""))}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ================= HALAMAN ================= */

const DocIntegrationApiSendJsonData = () => (
  <Stack gap={6}>
    <MockNotice />

    <DocExample
      title="1. JSON adalah format default"
      description={
        <>
          Instance <code>api</code> memakai header <code>Content-Type: application/json</code>, dan axios otomatis
          mengubah objek payload menjadi teks JSON. Jadi <code>useCreateUser()</code> tanpa opsi sudah mengirim JSON.
          Panel di kanan menampilkan request yang benar-benar dikirim.
        </>
      }
      code={`const { mutate, isPending } = useCreateUser(); // tanpa opsi = JSON

const onSubmit = (values: FormSchemaType) => {
  mutate(values, {
    onSuccess: () => reset(),
    onError: (error) => setServerErrors(error, setError),
  });
};

// Yang terjadi di service:
create: async (payload: CreateUserPayload) => {
  const { data } = await api.post<ApiResponse<User>>("/cms/users", payload);
  return data;
},

// Request:
// POST {VITE_API_URL}/cms/users
// Content-Type: application/json
// Authorization: Bearer <token>
// { "name": "Budi", "email": "budi@example.com", "password": "rahasia123", "role": "viewer" }`}
    >
      <SendJsonExample />
    </DocExample>

    <DocExample
      title="2. Tipe data: JSON vs FormData"
      description={
        <>
          JSON mempertahankan tipe data: angka tetap angka, boolean tetap boolean, dan objek bertingkat tetap
          bertingkat. FormData hanya mengenal string dan file. Bandingkan hasil payload yang sama di bawah ini.
        </>
      }
      code={`const payload = {
  name: "Budi Santoso",
  age: 30,                                    // JSON: 30          FormData: "30"
  is_active: true,                            // JSON: true        FormData: "1"
  tags: ["admin", "editor"],                  // JSON: array       FormData: tags[]=admin, tags[]=editor
  address: { city: "Bandung", zip: "40115" }, // JSON: objek       FormData: "[object Object]" ❌
  note: null,                                 // JSON: null        FormData: dilewati
  nickname: undefined,                        // JSON: dilewati    FormData: dilewati
  birth_date: new Date("1996-05-17"),         // JSON: ISO string  FormData: teks tanggal lokal ❌
};

api.post("/cms/users", payload);        // JSON
postFormData("/cms/users", payload);    // multipart/form-data

// Sebelum FormData: ubah objek bertingkat dan Date sendiri
postFormData("/cms/users", {
  ...payload,
  address_city: payload.address.city,
  birth_date: format(payload.birth_date, "yyyy-MM-dd"),
});`}
    >
      <JsonVsFormDataExample />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          <strong>Pakai JSON</strong> untuk semua request tanpa file. Ini pilihan default.
        </li>
        <li>
          <strong>Pakai FormData</strong> hanya jika ada file (gambar, PDF, Excel), atau backend memang meminta
          multipart.
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="3. Menambah endpoint JSON di service"
      description={
        <>
          Endpoint di luar CRUD standar ditulis di samping hasil <code>createCrudService</code>. Selalu berikan tipe
          response dengan <code>{"ApiResponse<T>"}</code>, lalu kembalikan <code>data</code> (body response), bukan
          objek response axios.
        </>
      }
      code={`// services/user.service.ts
const PATH = "/cms/users";

export const userService = {
  ...createCrudService<User, CreateUserPayload, UpdateUserPayload>(PATH),

  // POST dengan body JSON
  changePassword: async (id: string, payload: { current_password: string; password: string }) => {
    const { data } = await api.post<ApiResponse<null>>(\`\${PATH}/\${id}/change-password\`, payload);
    return data;
  },

  // GET dengan query params → /cms/users/export?format=xlsx&role=admin
  exportList: async (params: { format: "xlsx" | "csv"; role?: string }) => {
    const { data } = await api.get<Blob>(\`\${PATH}/export\`, { params, responseType: "blob" });
    return data;
  },

  // PATCH sebagian
  setStatus: async (id: string, status: User["status"]) => {
    const { data } = await api.patch<ApiResponse<User>>(\`\${PATH}/\${id}/status\`, { status });
    return data;
  },

  // DELETE dengan body
  removeMany: async (ids: number[]) => {
    const { data } = await api.delete<ApiResponse<null>>(PATH, { data: { ids } });
    return data;
  },

  // Header tambahan untuk satu request saja
  stats: async () => {
    const { data } = await api.get<ApiResponse<{ total: number }>>(\`\${PATH}/stats\`, {
      headers: { "Accept-Language": "id" },
    });
    return data;
  },
};`}
    >
      <DocPropsTable caption="Method axios pada instance api" rows={AXIOS_ROWS} />
    </DocExample>

    <DocExample
      title="4. Membuat hook untuk endpoint baru"
      description={
        <>
          Setiap endpoint di service dibungkus hook di <code>hooks/api/&lt;resource&gt;</code>. Untuk mutation,
          gunakan <code>useUserMutationOptions</code> supaya toast dan refresh cache sama dengan hook lain.
        </>
      }
      code={`// hooks/api/users/mutations.ts (useUserMutationOptions ada di file yang sama)
export function useChangeUserPassword() {
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: ChangePasswordPayload }) =>
      userService.changePassword(id, payload),
    // Toast sukses/gagal + refresh cache user
    ...useUserMutationOptions("Password changed"),
  });
}

// Jika hook tidak butuh toast bawaan, tulis callback sendiri:
export function useExportUsers() {
  return useMutation({
    mutationFn: userService.exportList,
    onSuccess: (blob) => downloadBlob(blob, "users.xlsx"),
    onError: (error) => toaster.create({ title: getErrorMessage(error), type: "error" }),
  });
}

// Komponen
const { mutate, isPending } = useChangeUserPassword();
mutate(
  { id: String(user.id), payload: { current_password, password } },
  { onError: (error) => setServerErrors(error, setError) }
);`}
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>Nama hook diawali kata kerja: useCreateX, useUpdateX, useChangeXPassword, useExportX.</li>
        <li>
          Payload lebih dari satu nilai dibungkus satu objek, karena <code>mutate</code> hanya menerima satu argumen.
        </li>
        <li>Ekspor hook baru dari index.ts folder resource-nya.</li>
      </ul>
    </DocExample>

    <DocExample
      title="5. Query params pada GET"
      description={
        <>
          Untuk GET, data dikirim lewat <code>config.params</code>, bukan body. axios menyusun query string-nya:
          nilai <code>undefined</code>/<code>null</code> dibuang dan array menjadi <code>key[]=...</code>. Tabel di
          bawah dihitung langsung dengan <code>api.getUri</code>.
        </>
      }
      code={`// ✅ Lewat params: aman untuk spasi, karakter khusus, dan nilai kosong
api.get("/cms/users", { params: { page: 2, search: "budi santoso", role: undefined } });
// → /cms/users?page=2&search=budi+santoso

// ❌ Hindari menyusun URL sendiri
api.get(\`/cms/users?page=\${page}&search=\${search}\`); // search berisi "&" atau spasi akan rusak`}
    >
      <ParamsExample />
    </DocExample>
  </Stack>
);

export default DocIntegrationApiSendJsonData;
