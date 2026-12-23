import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";

import BaseButton from "@/components/shared/atoms/BaseButton";
import BasePermissionGate from "@/components/shared/atoms/BasePermissionGate";
import UITable from "@/components/shared/molecules/UITable";
import AppPermissionMatrix from "@/components/shared/organisms/AppPermissionMatrix";
import { ACTION_LABELS } from "@/config/permissions";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { getRoleLabel } from "@/utils/access.utils";
import { useAuthStore } from "@/stores/authStore";

/* ================= DATA ================= */

const MATRIX_MODULES = [
  { key: "orders", label: "Order", actions: ["view", "create", "update", "delete", "approve"] },
  { key: "stocks", label: "Stok", actions: ["view", "update"] },
  { key: "reports", label: "Laporan", actions: ["view", "export"] },
];

const ENDPOINTS = [
  { method: "GET", path: "/cms/profile", result: "Data user yang login, termasuk permissions" },
  { method: "GET", path: "/cms/roles", result: "Daftar role, format sama dengan daftar lain" },
  { method: "GET", path: "/cms/roles/options", result: "[{ name, label, permissions }] untuk form user" },
  { method: "GET", path: "/cms/roles/:id", result: "Satu role" },
  { method: "POST", path: "/cms/roles", result: "Kirim label, description, permissions" },
  { method: "PUT", path: "/cms/roles/:id", result: "Sama seperti POST. Tolak untuk superadmin" },
  { method: "DELETE", path: "/cms/roles/:id", result: "Tolak role bawaan (403) dan yang masih dipakai (409)" },
];

const MATRIX_ROWS: DocPropsRow[] = [
  { name: "modules", type: "{ key, label, actions }[]", note: "Satu baris per modul. Wajib." },
  { name: "value, onChange", type: "string[], (value) => void", note: 'Izin yang diberikan, mis. ["orders.view"]. value wajib.' },
  { name: "canGrant", type: "(permission) => boolean", defaultValue: "semua boleh", note: "Izin yang boleh diubah user ini. Sisanya terkunci." },
  { name: "isReadOnly", type: "boolean", defaultValue: "false", note: "Hanya untuk dilihat." },
  { name: "actionLabels, labels", type: "object", note: "Teks judul tindakan dan judul lainnya." },
];

/* ================= DEMO ================= */

const CurrentAccess = () => {
  const user = useAuthStore((state) => state.user);
  const { can } = usePermissions();

  return (
    <>
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Kamu masuk sebagai <strong>{user ? getRoleLabel(user.role) : "tamu"}</strong>. Izin menghapus tag:{" "}
        <strong>{can("tags.delete") ? "ada" : "tidak ada"}</strong>. Izin mengubah role:{" "}
        <strong>{can("roles.update") ? "ada" : "tidak ada"}</strong>.
      </p>
      <div className="flex flex-wrap gap-3">
        <BasePermissionGate permission="tags.delete" mode="disable">
          <BaseButton size="sm" colorPalette="red">Hapus tag</BaseButton>
        </BasePermissionGate>
        <BasePermissionGate permission="roles.update" mode="disable">
          <BaseButton size="sm" variant="outline">Ubah role</BaseButton>
        </BasePermissionGate>
      </div>
    </>
  );
};

const MatrixDemo = () => {
  const [value, setValue] = useState(["orders.view", "orders.create", "reports.view"]);
  return (
    <>
      <AppPermissionMatrix
        modules={MATRIX_MODULES}
        value={value}
        onChange={setValue}
        actionLabels={{ view: "Lihat", create: "Buat", update: "Ubah", delete: "Hapus", approve: "Setujui", export: "Ekspor" }}
      />
      <p className="break-words text-sm text-gray-600 dark:text-gray-400">{value.length ? value.join(", ") : "Belum ada izin"}</p>
    </>
  );
};

const linkClass = "font-medium text-digital-blue-600 underline dark:text-digital-blue-300";

/* ================= HALAMAN ================= */

const PermissionsDocumentation = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Cara kerjanya"
      description="Setiap user punya satu role, dan setiap role berisi daftar izin. Izin ditulis modul.tindakan, misalnya tags.delete."
      code={`const { can } = usePermissions();

can("tags.create");                  // satu izin
can(["tags.view", "tags.delete"]);   // semuanya harus ada`}
    >
      <CurrentAccess />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Role dan izinnya diatur di <Link to="/roles" className={linkClass}>halaman Roles</Link>, tanpa mengubah kode. Buka
          sebagai superadmin.
        </li>
        <li>Superadmin selalu boleh semuanya, supaya tidak ada yang bisa mengunci dirinya sendiri.</li>
        <li>Perubahan role berlaku untuk user yang sedang login saat tabnya dibuka kembali, tanpa login ulang.</li>
        <li>
          Semua ini hanya mengatur tampilan. <strong>Backend wajib memeriksa izin yang sama di setiap endpoint.</strong>
        </li>
      </ul>
    </DocExample>

    <DocExample
      title="2. Sembunyikan atau matikan tombol"
      description="Pakai usePermissions di dalam logika, atau BasePermissionGate jika ingin tombolnya tetap terlihat beserta alasannya."
      code={`import { usePermissions } from "@/hooks/shared/usePermissions";
import BasePermissionGate from "@/components/shared/atoms/BasePermissionGate";

// Sembunyikan
{can("tags.create") && <BaseButton>Add tag</BaseButton>}

// Tombol di setiap baris tabel
{ label: "Delete", isHidden: () => !can("tags.delete"), onClick: remove }

// Tetap terlihat tapi nonaktif, dengan alasan saat disorot
<BasePermissionGate permission="tags.delete" mode="disable">
  <BaseButton>Hapus tag</BaseButton>
</BasePermissionGate>`}
    >
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Nama izin yang salah ketik langsung ketahuan saat <code>npm run typecheck</code>. Pilihan lain untuk gate, seperti
        batas role, ada di{" "}
        <Link to="/documentations/misc/permission-gate" className={linkClass}>Permission Gate</Link>.
      </p>
    </DocExample>

    <DocExample
      title="3. Menu dan halaman"
      description="Cukup isi permission di menu. Menunya hilang dan halamannya tertutup untuk yang tidak berhak."
      fileName="components/layouts/Sidebar/menu.ts"
      language="ts"
      code={`{
  icon: Tags,
  label: 'Tags',
  path: '/tags',
  permission: 'tags.view',
}

// Berlaku otomatis dari satu baris itu:
// /tags/list, /tags/detail/3   butuh tags.view
// /tags/create                 juga butuh tags.create
// /tags/update/3               juga butuh tags.update`}
    >
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Halaman yang tidak ada di menu terbuka untuk semua user yang login, misalnya profil.
      </p>
    </DocExample>

    <DocExample
      title="4. Menambah izin"
      description="Modul dari generator sudah mendaftarkan izinnya sendiri. Untuk tindakan tambahan, tulis di satu file ini."
      fileName="config/permissions.ts"
      language="ts"
      code={`export const ACTION_LABELS = {
  // ...
  approve: "Approve",
};

export const PERMISSION_MODULES = [
  // Tambahkan "approve" di samping CRUD
  { key: "orders", label: "Orders", actions: ["view", "create", "update", "delete", "approve"] },

  // isRestricted: tidak diberikan ke admin secara bawaan
  { key: "salaries", label: "Salaries", actions: CRUD, isRestricted: true },
];`}
    >
      <p className="text-sm text-gray-700 dark:text-gray-300">
        Kolom barunya langsung muncul di halaman Roles, dan <code>can(&quot;orders.approve&quot;)</code> bisa dipakai.
      </p>
    </DocExample>

    <DocExample
      title="5. Tabel centang"
      description="Mencentang tindakan apa pun ikut memberi izin melihat, dan mencabut izin melihat mencabut semuanya di baris itu."
      code={`import AppPermissionMatrix from "@/components/shared/organisms/AppPermissionMatrix";

<AppPermissionMatrix
  modules={[{ key: "orders", label: "Order", actions: ["view", "create", "approve"] }]}
  value={permissions}
  onChange={setPermissions}
  actionLabels={{ view: "Lihat", create: "Buat", approve: "Setujui" }}
/>`}
    >
      <MatrixDemo />
      <DocPropsTable caption="Props AppPermissionMatrix" rows={MATRIX_ROWS} />
    </DocExample>

    <DocExample
      title="6. Sambungkan ke backend"
      description="Sertakan role dan permissions di data user, baik saat login maupun di /cms/profile."
      language="json"
      fileName="data.user"
      code={`{
  "id": 7,
  "name": "Tika",
  "email": "tika@contoh.test",
  "role": "kasir",
  "permissions": ["orders.view", "orders.create"]
}`}
    >
      <UITable
        caption="Endpoint"
        size="sm"
        rowKey={({ method, path }) => `${method} ${path}`}
        data={ENDPOINTS}
        columns={[
          { key: "method", header: "Method" },
          { key: "path", header: "Path", cell: ({ path }) => <code className="text-xs">{path}</code> },
          { key: "result", header: "Keterangan", isWrapped: true },
        ]}
      />
      <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        <li>
          Jika memakai Laravel, format izinnya cocok dengan paket spatie/laravel-permission.
        </li>
        <li>
          Selama <code>permissions</code> belum dikirim, izinnya memakai <code>DEFAULT_ROLE_PERMISSIONS</code> di{" "}
          <code>config/permissions.ts</code>. Role buatan sendiri tidak punya izin apa pun sampai backend mengirimnya.
        </li>
        <li>Tolak juga di server jika seseorang memberi izin atau role yang melebihi miliknya sendiri.</li>
      </ul>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Nama tindakan yang tersedia sekarang: {Object.keys(ACTION_LABELS).join(", ")}.
      </p>
    </DocExample>
  </Stack>
);

export default PermissionsDocumentation;
