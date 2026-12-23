import { useState } from "react";
import { Card, Stack } from "@chakra-ui/react";

import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BasePermissionGate from "@/components/shared/atoms/BasePermissionGate";
import { useAccess } from "@/components/shared/atoms/BasePermissionGate/useAccess";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { useUserRole } from "@/hooks/shared/useUserRole";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";
import { ROLE_LABELS, ROLES, type Role } from "@/types/auth.types";

const PROPS_ROWS: DocPropsRow[] = [
  { name: "children", type: "ReactNode | (access) => ReactNode", defaultValue: "wajib diisi", note: "Isi yang dilindungi. Fungsi menerima allowed, role, user, dan reason; mode dan fallback diabaikan." },
  { name: "minRole", type: "Role", note: "Role minimal sesuai urutan superadmin > admin > editor > viewer." },
  { name: "permission", type: "Permission | Permission[]", note: 'Izin yang harus dimiliki, mis. "tags.delete". Jika berupa daftar, semuanya.' },
  { name: "roles", type: "Role[]", note: "Hanya role ini yang boleh." },
  { name: "exceptRoles", type: "Role[]", note: "Role ini tidak boleh." },
  { name: "allow", type: "boolean | (context) => boolean", note: "Syarat tambahan, mis. pemilik data. Menerima role, user, dan isAuthenticated." },
  { name: "requireAuth", type: "boolean", defaultValue: "false", note: "Wajib login." },
  { name: "userRole", type: "Role", defaultValue: "role user login", note: "Periksa role lain, mis. role user di baris tabel." },
  { name: "mode", type: '"hide" | "disable"', defaultValue: '"hide"', note: "Sembunyikan, atau tetap tampil tapi nonaktif dengan tooltip alasan." },
  { name: "fallback", type: "ReactNode", defaultValue: "kosong", note: "Isi pengganti saat ditolak pada mode hide." },
  { name: "deniedReason", type: "ReactNode", defaultValue: "dari aturan", note: 'Isi tooltip pada mode disable, mis. "Hanya untuk Admin ke atas".' },
  { name: "tooltipPlacement", type: "BaseTooltipPlacement", defaultValue: '"top"', note: "Posisi tooltip alasan." },
];

const POSTS = [
  { id: 1, title: "Rilis fitur baru", authorRole: "editor" as Role, status: "Draft" },
  { id: 2, title: "Kebijakan privasi", authorRole: "admin" as Role, status: "Terbit" },
];

/** Contoh hook: menu aksi yang isinya bergantung role. */
const ActionMenu = ({ role }: { role: Role }) => {
  const canPublish = useAccess({ minRole: "editor", userRole: role }).allowed;
  const canDelete = useAccess({ minRole: "admin", userRole: role }).allowed;
  const actions = ["Lihat", canPublish && "Publikasikan", canDelete && "Hapus"].filter(Boolean);

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <BaseBadge key={String(action)} colorPalette={action === "Hapus" ? "red" : "blue"}>
          {action}
        </BaseBadge>
      ))}
    </div>
  );
};

const DocMiscPermissionGate = () => {
  const signedInRole = useUserRole();
  // Demo memakai `userRole` agar role bisa dicoba tanpa mengubah akun yang login.
  const [role, setRole] = useState<Role>(signedInRole);

  return (
    <Stack gap={6}>
      {/* Menempel tepat di bawah header aplikasi (tinggi 65px) supaya role bisa diganti sambil membaca contoh. */}
      <Card.Root position="sticky" top="calc(65px + 0.5rem)" zIndex={1} size="sm">
        <Card.Body flexDirection="row" flexWrap="wrap" alignItems="center" columnGap={3} rowGap={1}>
          <span className="text-sm font-medium">Lihat sebagai</span>
          <BaseSegmentedControl
            size="sm"
            value={role}
            onChange={(value) => setRole(value as Role)}
            options={ROLES.map((item) => ({ label: ROLE_LABELS[item], value: item }))}
          />
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Kamu login sebagai {ROLE_LABELS[signedInRole]}; pilihan ini hanya untuk contoh di halaman ini.
          </span>
        </Card.Body>
      </Card.Root>

      <DocExample
        title="1. Role minimal"
        description={
          <>
            <code>BasePermissionGate</code> menampilkan isinya hanya untuk role yang diizinkan. <code>minRole</code>{" "}
            mengikuti urutan role: <code>minRole="editor"</code> berlaku untuk Editor, Admin, dan Superadmin.
          </>
        }
        code={`import BasePermissionGate from "@/components/shared/atoms/BasePermissionGate";

<BasePermissionGate minRole="editor">
  <BaseButton>Publikasikan</BaseButton>
</BasePermissionGate>

<BasePermissionGate minRole="admin">
  <BaseButton colorPalette="red">Hapus</BaseButton>
</BasePermissionGate>`}
      >
        <div className="flex flex-wrap gap-2">
          <BaseButton size="sm" variant="outline">
            Lihat
          </BaseButton>
          <BasePermissionGate minRole="editor" userRole={role}>
            <BaseButton size="sm">Publikasikan</BaseButton>
          </BasePermissionGate>
          <BasePermissionGate minRole="admin" userRole={role}>
            <BaseButton size="sm" colorPalette="red">
              Hapus
            </BaseButton>
          </BasePermissionGate>
        </div>
      </DocExample>

      <DocExample
        title="2. Daftar role dan pengecualian"
        description={
          <>
            <code>roles</code> hanya mengizinkan role yang disebut. <code>exceptRoles</code> mengizinkan semua kecuali
            role yang disebut. Semua aturan yang diisi harus terpenuhi.
          </>
        }
        code={`<BasePermissionGate roles={["superadmin"]}>Pengaturan sistem</BasePermissionGate>
<BasePermissionGate roles={["admin", "editor"]}>Antrean moderasi</BasePermissionGate>
<BasePermissionGate exceptRoles={["viewer"]}>Tombol komentar</BasePermissionGate>`}
      >
        <ul className="space-y-1 text-sm">
          {[
            { label: "Pengaturan sistem", rule: { roles: ["superadmin"] as Role[] } },
            { label: "Antrean moderasi", rule: { roles: ["admin", "editor"] as Role[] } },
            { label: "Tombol komentar", rule: { exceptRoles: ["viewer"] as Role[] } },
          ].map(({ label, rule }) => (
            <li key={label} className="flex items-center gap-2">
              <BasePermissionGate {...rule} userRole={role}>
                {({ allowed, reason }) => (
                  <>
                    <BaseBadge colorPalette={allowed ? "green" : "gray"}>{allowed ? "tampil" : "disembunyikan"}</BaseBadge>
                    <span>{label}</span>
                    {reason && <span className="text-gray-500 dark:text-gray-400">({reason})</span>}
                  </>
                )}
              </BasePermissionGate>
            </li>
          ))}
        </ul>
      </DocExample>

      <DocExample
        title="3. Isi pengganti"
        description={
          <>
            Secara default isi yang ditolak tidak ditampilkan sama sekali. <code>fallback</code> menampilkan isi lain,
            mis. pesan atau versi baca saja.
          </>
        }
        code={`<BasePermissionGate
  minRole="admin"
  fallback={<p>Laporan keuangan hanya untuk Admin.</p>}
>
  <FinanceReport />
</BasePermissionGate>`}
      >
        <BasePermissionGate
          minRole="admin"
          userRole={role}
          fallback={
            <p className="rounded-lg border border-dashed p-3 text-sm text-gray-500 dark:text-gray-400">Laporan keuangan hanya untuk Admin.</p>
          }
        >
          <p className="rounded-lg border p-3 text-sm">Laporan keuangan: pendapatan Desember Rp 128.400.000</p>
        </BasePermissionGate>
      </DocExample>

      <DocExample
        title="4. Nonaktif dengan alasan"
        description={
          <>
            <code>mode="disable"</code> tetap menampilkan isi tapi nonaktif, dengan tooltip alasan saat di-hover atau
            di-focus. Isinya dibungkus fieldset sehingga semua kontrol form di dalamnya ikut nonaktif, dan komponen
            seperti <code>BaseButton</code> juga diberi prop <code>disabled</code>.
          </>
        }
        code={`<BasePermissionGate minRole="admin" mode="disable">
  <BaseButton colorPalette="red">Hapus</BaseButton>
</BasePermissionGate>

<BasePermissionGate minRole="editor" mode="disable" deniedReason="Minta Editor untuk mengubah judul">
  <input placeholder="Judul" />
  <BaseButton>Simpan</BaseButton>
</BasePermissionGate>`}
      >
        <div className="flex flex-col items-start gap-4">
          <BasePermissionGate minRole="admin" mode="disable" userRole={role}>
            <BaseButton size="sm" colorPalette="red">
              Hapus
            </BaseButton>
          </BasePermissionGate>
          <BasePermissionGate
            minRole="editor"
            mode="disable"
            userRole={role}
            deniedReason="Minta Editor untuk mengubah judul"
          >
            <div className="flex flex-wrap gap-2">
              <input
                className="rounded-md border bg-transparent px-3 py-1.5 text-sm disabled:opacity-50"
                placeholder="Judul"
                defaultValue="Rilis fitur baru"
              />
              <BaseButton size="sm">Simpan</BaseButton>
            </div>
          </BasePermissionGate>
        </div>
      </DocExample>

      <DocExample
        title="5. Syarat khusus"
        description={
          <>
            <code>allow</code> menerima boolean atau fungsi dengan <code>role</code>, <code>user</code>, dan{" "}
            <code>isAuthenticated</code>, mis. hanya penulis atau Superadmin yang boleh mengedit. <code>userRole</code>{" "}
            memeriksa role lain, mis. role user di baris tabel.
          </>
        }
        code={`<BasePermissionGate allow={({ role, user }) => user?.id === post.authorId || role === "superadmin"}>
  <BaseButton>Edit</BaseButton>
</BasePermissionGate>

// hasil hook lain juga bisa dipakai
const { canEdit } = useUserPermissions();
<BasePermissionGate allow={canEdit(row)} mode="disable">
  <BaseIconButton aria-label="Edit" />
</BasePermissionGate>`}
      >
        <ul className="divide-y rounded-lg border text-sm">
          {POSTS.map((post) => (
            <li key={post.id} className="flex items-center justify-between gap-4 px-3 py-2">
              <span>
                {post.title} <span className="text-gray-500 dark:text-gray-400">· ditulis {ROLE_LABELS[post.authorRole]}</span>
              </span>
              <BasePermissionGate
                mode="disable"
                userRole={role}
                allow={({ role: current }) => current === post.authorRole || current === "superadmin"}
                deniedReason={`Hanya penulis (${ROLE_LABELS[post.authorRole]}) atau Superadmin`}
              >
                <BaseButton size="xs" variant="outline">
                  Edit
                </BaseButton>
              </BasePermissionGate>
            </li>
          ))}
        </ul>
      </DocExample>

      <DocExample
        title="6. Fungsi sebagai isi"
        description={
          <>
            Jika <code>children</code> berupa fungsi, kamu mengatur sendiri tampilan saat diizinkan dan ditolak. Fungsi
            menerima <code>allowed</code>, <code>role</code>, <code>user</code>, dan <code>reason</code>.
          </>
        }
        code={`<BasePermissionGate minRole="editor">
  {({ allowed, reason }) =>
    allowed ? <PostEditor /> : <PostPreview note={reason} />
  }
</BasePermissionGate>`}
      >
        <BasePermissionGate minRole="editor" userRole={role}>
          {({ allowed, reason }) =>
            allowed ? (
              <p className="rounded-lg border p-3 text-sm">✏️ Mode edit: kamu bisa mengubah isi postingan.</p>
            ) : (
              <p className="rounded-lg border border-dashed p-3 text-sm text-gray-500 dark:text-gray-400">👁️ Mode baca saja. {reason}.</p>
            )
          }
        </BasePermissionGate>
      </DocExample>

      <DocExample
        title="7. Hook useAccess"
        description={
          <>
            <code>useAccess</code> memberi hasil yang sama tanpa elemen, untuk logika sendiri seperti menyusun menu,
            kolom tabel, atau parameter query.
          </>
        }
        code={`import { useAccess } from "@/components/shared/atoms/BasePermissionGate/useAccess";

const { allowed: canPublish } = useAccess({ minRole: "editor" });
const { allowed: canDelete, reason } = useAccess({ minRole: "admin" });

const actions = ["Lihat", canPublish && "Publikasikan", canDelete && "Hapus"].filter(Boolean);`}
      >
        <ActionMenu role={role} />
      </DocExample>

      <DocExample
        title="8. Parameter"
        description="Semua props BasePermissionGate. Aturan yang sama berlaku untuk useAccess."
        code={`<BasePermissionGate
  minRole="editor"
  exceptRoles={["admin"]}
  allow={({ user }) => user?.id === post.authorId}
  mode="disable"
  deniedReason="Hanya penulis yang boleh mengedit"
>
  <BaseButton>Edit</BaseButton>
</BasePermissionGate>`}
      >
        <DocPropsTable caption="Props BasePermissionGate" rows={PROPS_ROWS} />
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>
            <b>Hanya mengatur tampilan.</b> Backend tetap wajib memeriksa hak akses di setiap endpoint.
          </li>
          <li>Ikut berubah otomatis saat user login, logout, atau role-nya berubah.</li>
          <li>Role yang kosong atau tidak dikenal dianggap Viewer, jadi kesalahan data tidak memberi akses lebih.</li>
          <li>
            Untuk melindungi satu halaman penuh, pakai <code>roles</code> pada menu sidebar; <code>RoleRoute</code>{" "}
            sudah memeriksanya.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocMiscPermissionGate;
