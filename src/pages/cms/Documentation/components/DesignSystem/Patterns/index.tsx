import { useState } from "react";
import { Stack } from "@chakra-ui/react";
import { Edit, Plus, Trash } from "lucide-react";

import CrudDetailItem from "@/components/fragments/Crud/CrudDetailItem";
import BaseBadge from "@/components/shared/atoms/BaseBadge";
import BaseButton from "@/components/shared/atoms/BaseButton";
import BaseEmptyData from "@/components/shared/atoms/BaseEmptyData";
import BaseSegmentedControl from "@/components/shared/atoms/BaseSegmentedControl";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import UIErrorState from "@/components/shared/molecules/UIErrorState";
import UIFormActions from "@/components/shared/molecules/UIFormActions";
import UIFormField from "@/components/shared/molecules/UIFormField";
import UISkeletonLayout from "@/components/shared/molecules/UISkeletonLayout";
import { AppDialog } from "@/components/shared/organisms/AppDialog";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

import { DocLink } from "../components/DocLink";
import { DocList, DocNote } from "../components/DocNote";
import { DocTable } from "../components/DocTable";

const STATE_OPTIONS = [
  { label: "Memuat", value: "loading" },
  { label: "Kosong", value: "empty" },
  { label: "Gagal", value: "error" },
  { label: "Ada isi", value: "ready" },
];

const STATE_ROWS = [
  { name: "Pertama kali memuat", use: <DocLink to="misc/skeleton">UISkeletonLayout</DocLink>, note: "Bentuknya mirip isi aslinya. Untuk satu data: BaseLoaderSpiner." },
  { name: "Memuat ulang", use: "Data lama tetap tampil", note: "AppDataTable menambahkan penanda di atasnya. Jangan kembali ke skeleton." },
  { name: "Aksi sedang berjalan", use: <DocLink to="button/basic">isLoading di tombol</DocLink>, note: "Bagian lain di halaman tidak perlu ikut terkunci." },
  { name: "Kemajuan diketahui", use: <DocLink to="misc/progress-bar">BaseProgressBar</DocLink>, note: "Mis. unggah berkas." },
  { name: "Belum ada data", use: <DocLink to="misc/empty-data">BaseEmptyData</DocLink>, note: "Jelaskan isinya nanti apa, ditambah tombol untuk membuatnya." },
  { name: "Pencarian tanpa hasil", use: "AppDataTable", note: "Pesannya berbeda dari belum ada data, dan sudah dibedakan otomatis." },
  { name: "Gagal dimuat", use: <code>UIErrorState</code>, note: "Isi onRetry. Jangan menampilkannya sebagai data kosong." },
  { name: "Data tidak ditemukan (404)", use: <code>CrudLoader</code>, note: "Tanpa tombol coba lagi, karena hasilnya akan sama." },
];

const StatesDemo = () => {
  const [state, setState] = useState("loading");

  return (
    <>
      <div className="overflow-x-auto">
        <BaseSegmentedControl size="sm" ariaLabel="Keadaan data" options={STATE_OPTIONS} value={state} onChange={setState} />
      </div>
      <div className="min-h-64 rounded-2xl border border-gray-200 p-4 dark:border-white/10">
        {state === "loading" && <UISkeletonLayout variant="table" count={4} />}
        {state === "empty" && (
          <BaseEmptyData
            title="Belum ada tag"
            description="Tag membantu pembaca menemukan artikel sejenis."
            action={<BaseButton colorPalette="primary" size="sm" leftIcon={<Plus />}>Tambah tag</BaseButton>}
          />
        )}
        {state === "error" && (
          <UIErrorState
            title="Tag gagal dimuat"
            error={{ message: "Server tidak merespons." }}
            retryLabel="Coba lagi"
            onRetry={() => setState("loading")}
          />
        )}
        {state === "ready" && (
          <ul className="divide-y divide-gray-200 text-sm dark:divide-white/10">
            {["Berita", "Promo", "Tutorial"].map((name) => (
              <li key={name} className="flex items-center justify-between py-3">
                {name}
                <BaseBadge colorPalette="green">Aktif</BaseBadge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

const DeleteDemo = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <BaseButton colorPalette="red" leftIcon={<Trash />} onClick={() => setIsOpen(true)}>
        Hapus
      </BaseButton>
      <AppDialog
        variant="danger"
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Hapus tag?"
        description="Promo akan dihapus dan tidak bisa dikembalikan."
        confirmText="Hapus"
        cancelText="Batal"
        onConfirm={() => setIsOpen(false)}
      />
    </>
  );
};

const DocDesignSystemPatterns = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Mulai dari generator"
      description={
        <>
          Modul baru dibuat dengan <DocLink to="module-generator">Module Generator</DocLink>. Hasilnya sudah mengikuti semua
          pola di halaman ini. Contoh jadinya ada di <code>src/pages/cms/Tags</code>.
        </>
      }
      code={`npm run make:module`}
      language="bash"
    >
      <DocTable
        caption="Halaman dalam satu modul"
        headers={["Halaman", "Alamat", "Isi"]}
        rows={[
          { key: "list", cells: ["Daftar", <code>/tags/list</code>, "Tabel, pencarian, filter, dan tombol tambah."] },
          { key: "detail", cells: ["Detail", <code>/tags/detail/:id</code>, "Semua kolom, dengan tombol ubah dan hapus."] },
          { key: "create", cells: ["Tambah", <code>/tags/create</code>, "Form kosong."] },
          { key: "update", cells: ["Ubah", <code>/tags/update/:id</code>, "Form yang sama, sudah terisi."] },
        ]}
      />
    </DocExample>

    <DocExample
      title="2. Halaman daftar"
      description="Satu kartu berisi satu tabel. Tombol tambah selalu di kanan atas."
      code={`<UIContentCard>
  <AppDataTable
    data={data?.data.data ?? []}
    totalRows={data?.data.meta.total ?? 0}
    loading={isFetching}
    error={error}
    onRetry={() => void refetch()}
    columns={columns}
    rowKey="id"
    serverSide
    onParamsChange={setParams}
    searchable
    filters={filters}
    rowActions={rowActions}
    bulkActions={bulkActions}
    rightToolbarContent={can("tags.create") && <BaseButton colorPalette="primary">Add tag</BaseButton>}
  />
</UIContentCard>`}
      fileName="src/pages/cms/Tags/List/index.tsx"
    >
      <DocList
        items={[
          "Kolom nama menjadi tautan ke halaman detail.",
          "Urutan kolom: pengenal, nama, status, lalu tanggal. Aksi selalu paling akhir.",
          "Angka rata kanan, supaya mudah dibandingkan.",
          <>Isi <code>error</code> dan <code>onRetry</code>. Tanpa itu, data yang gagal dimuat terlihat seperti data kosong.</>,
          <>Lihat semua pilihannya di <DocLink to="table/datatable/server-side">Datatable Server Side</DocLink>.</>,
        ]}
      />
    </DocExample>

    <DocExample
      title="3. Halaman detail"
      description="Nama data di kiri, aksi di kanan, lalu isinya dalam kolom."
      code={`<CrudLoader query={useTagDetail(id)} label="Tag">
  {(tag) => (
    <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      <CrudDetailItem label="Name">{tag.name}</CrudDetailItem>
    </dl>
  )}
</CrudLoader>`}
      fileName="src/pages/cms/Tags/Detail/index.tsx"
    >
      <div className="rounded-2xl border border-gray-200 p-4 dark:border-white/10 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xl font-semibold">Promo</p>
          <div className="flex gap-2">
            <BaseButton variant="outline" leftIcon={<Edit />}>Ubah</BaseButton>
            <DeleteDemo />
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-1 gap-6 border-t border-gray-100 pt-6 dark:border-white/10 sm:grid-cols-3">
          <CrudDetailItem label="Keterangan" isWide>Potongan harga dan penawaran khusus.</CrudDetailItem>
          <CrudDetailItem label="Status"><BaseBadge colorPalette="green">Aktif</BaseBadge></CrudDetailItem>
          <CrudDetailItem label="Dibuat oleh">{null}</CrudDetailItem>
        </dl>
      </div>
      <DocNote>
        <code>CrudLoader</code> mengurus keadaan memuat, gagal, dan tidak ditemukan. Nilai kosong otomatis menjadi
        &quot;-&quot;.
      </DocNote>
    </DocExample>

    <DocExample
      title="4. Halaman form"
      description="Halaman tambah dan ubah memakai satu komponen form yang sama."
      code={`<AppFormWrapper onSubmit={submit}>
  <AppUnsavedChangesGuard when={isDirty && !isSubmitting} />

  <UIFormField label="Name" isRequired error={errors.name?.message}>
    <BaseTextInput name="name" registration={register("name")} />
  </UIFormField>

  <UIFormActions
    actions={[
      { label: "Cancel", variant: "ghost", colorPalette: "gray", onClick: onCancel },
      { label: "Save changes", type: "submit", isLoading: isSubmitting },
    ]}
  />
</AppFormWrapper>`}
      fileName="src/pages/cms/Tags/components/TagForm/index.tsx"
    >
      <div>
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <UIFormField label="Nama" isRequired error="Nama wajib diisi">
            <BaseTextInput name="pattern-name" autoComplete="off" />
          </UIFormField>
          <UIFormField label="Slug" helperText="Dibuat otomatis jika dikosongkan.">
            <BaseTextInput name="pattern-slug" autoComplete="off" />
          </UIFormField>
        </div>
        <UIFormActions
          actions={[{ label: "Batal", variant: "ghost", colorPalette: "gray" }, { label: "Simpan perubahan" }]}
        />
      </div>
      <DocList
        items={[
          "Satu kolom di ponsel, paling banyak dua kolom di layar lebar. Isian panjang selebar form.",
          "Tandai yang wajib. Isian yang boleh kosong tidak perlu keterangan.",
          "Tombol kirim tetap aktif. Galat muncul setelah dikirim, dan fokus pindah ke isian pertama yang salah.",
          <>Galat dari server ditampilkan di isiannya lewat <code>setServerErrors</code>.</>,
          "Setelah tersimpan, kembali ke daftar. Jika gagal, isian pengguna tidak boleh hilang.",
          <>Form panjang dikelompokkan. Lihat <DocLink to="form/layouts/sticky">Sticky Form</DocLink>.</>,
        ]}
      />
    </DocExample>

    <DocExample
      title="5. Keadaan data"
      description="Setiap bagian yang memuat data punya empat keadaan. Pilih salah satu untuk melihat contohnya."
      code={`if (isLoading) return <UISkeletonLayout variant="table" />;
if (error) return <UIErrorState error={error} onRetry={() => void refetch()} />;
if (items.length === 0) return <BaseEmptyData title="Belum ada tag" action={addButton} />;
return <TagList items={items} />;`}
    >
      <StatesDemo />
      <DocTable
        caption="Yang ditampilkan per keadaan"
        headers={["Keadaan", "Pakai", "Catatan"]}
        rows={STATE_ROWS.map(({ name, use, note }) => ({ key: name, cells: [name, use, note] }))}
      />
    </DocExample>

    <DocExample
      title="6. Hak akses"
      description={
        <>
          Tampilan hanya membantu pengguna; server tetap wajib memeriksa izinnya. Lihat{" "}
          <DocLink to="permissions">Roles &amp; Permissions</DocLink>.
        </>
      }
      code={`const { can } = usePermissions();
{can("tags.create") && <BaseButton colorPalette="primary">Add tag</BaseButton>}`}
    >
      <DocTable
        caption="Yang ditampilkan saat tidak punya izin"
        headers={["Bagian", "Perilaku", "Cara"]}
        rows={[
          { key: "menu", cells: ["Menu sidebar", "Disembunyikan", <code>permission di menu.ts</code>] },
          { key: "page", cells: ["Halaman dibuka langsung", "Pesan akses ditolak", <code>RoleRoute</code>] },
          { key: "action", cells: ["Tombol aksi", "Disembunyikan", <code>can(...)</code>] },
          { key: "explain", cells: ["Aksi yang perlu diketahui ada", "Nonaktif, dengan alasan di tooltip", <DocLink to="misc/permission-gate">BasePermissionGate</DocLink>] },
        ]}
      />
    </DocExample>

    <DocExample
      title="7. Menghapus"
      description="Selalu minta konfirmasi, dengan nama data yang dihapus dan akibatnya."
      code={`<CrudDeleteDialog
  items={deletion.items}
  getName={(tag) => tag.name}
  label={["tag", "tags"]}
  mutation={deleteMutation}
  open={isDeleteOpen}
  onOpenChange={setIsDeleteOpen}
/>`}
    >
      <DeleteDemo />
      <DocList
        items={[
          "Tombolnya menyebut aksinya: Hapus, bukan OK atau Ya.",
          "Dialog tetap terbuka jika server menolak, supaya bisa dicoba lagi.",
          "Untuk aksi massal, sebut jumlahnya dan paling banyak tiga nama.",
          "Aksi yang mudah dibatalkan, mis. mengarsipkan, tidak perlu konfirmasi.",
        ]}
      />
    </DocExample>
  </Stack>
);

export default DocDesignSystemPatterns;
