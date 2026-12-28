import { useState } from "react";
import { Button, Field, Stack } from "@chakra-ui/react";

import { AppDialog, type AppDialogProps } from "@/components/shared/organisms/AppDialog";
import { BaseTextInput } from "@/components/shared/atoms/BaseTextInput";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

type DialogDemoProps = {
  trigger: string;
  triggerColor?: string;
  triggerVariant?: "solid" | "outline" | "ghost";
  /** Jika true, tombol konfirmasi menampilkan loading selama 1,5 detik sebelum dialog tertutup. */
  simulateLoading?: boolean;
  dialog: Omit<AppDialogProps, "open" | "onOpenChange" | "isLoading">;
};

/** Tombol pemicu dan AppDialog dengan state buka-tutup lokal, untuk keperluan demo. */
const DialogDemo = ({
  trigger,
  triggerColor = "primary",
  triggerVariant = "solid",
  simulateLoading = false,
  dialog,
}: DialogDemoProps) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = () => {
    dialog.onConfirm?.();

    if (simulateLoading) {
      setLoading(true);
      window.setTimeout(() => {
        setLoading(false);
        setOpen(false);
      }, 1500);
    } else {
      setOpen(false);
    }
  };

  return (
    <>
      <Button colorPalette={triggerColor} variant={triggerVariant} onClick={() => setOpen(true)}>
        {trigger}
      </Button>

      <AppDialog
        {...dialog}
        open={open}
        onOpenChange={setOpen}
        isLoading={loading}
        onConfirm={dialog.mode === "form" ? undefined : handleConfirm}
        onCancel={dialog.onCancel}
      />
    </>
  );
};

const DocOtherDialog = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>AppDialog</code> adalah modal dengan judul, deskripsi, isi, dan tombol aksi. Buka dengan state{" "}
            <code>open</code> dan <code>onOpenChange</code>.
          </>
        }
        code={`import { AppDialog } from "@/components/shared/organisms/AppDialog";

const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Buka dialog</Button>

<AppDialog
  open={open}
  onOpenChange={setOpen}
  title="Dialog default"
  description="Dialog netral tanpa ikon status."
  onConfirm={() => save()}
>
  Apakah Anda yakin ingin melanjutkan?
</AppDialog>`}
      >
        <DialogDemo
          trigger="Dialog default"
          dialog={{
            title: "Dialog default",
            description: "Dialog netral tanpa ikon status.",
            children: "Apakah Anda yakin ingin melanjutkan?",
          }}
        />
      </DocExample>

      <DocExample
        title="2. Varian status"
        description={
          <>
            <code>variant</code> memberi warna dan ikon sesuai makna pesan: <code>info</code>, <code>success</code>,{" "}
            <code>warning</code>, atau <code>danger</code>. Varian <code>danger</code> cocok untuk aksi yang tidak bisa
            dibatalkan.
          </>
        }
        code={`<AppDialog variant="info" title="Versi baru tersedia" confirmText="Muat ulang" ... />
<AppDialog variant="success" title="Tersimpan" confirmText="Mengerti" ... />
<AppDialog variant="warning" title="Perubahan belum disimpan" confirmText="Keluar" ... />
<AppDialog variant="danger" title="Hapus item" confirmText="Hapus" ... />`}
      >
        <Stack direction="row" flexWrap="wrap" gap={3}>
          <DialogDemo
            trigger="Info"
            triggerColor="primary"
            triggerVariant="outline"
            dialog={{
              variant: "info",
              title: "Versi baru tersedia",
              description: "Versi terbaru aplikasi sudah siap.",
              children: "Muat ulang halaman untuk menerapkan perubahan.",
              confirmText: "Muat ulang",
            }}
          />
          <DialogDemo
            trigger="Success"
            triggerColor="green"
            triggerVariant="outline"
            dialog={{
              variant: "success",
              title: "Berhasil disimpan",
              description: "Perubahan Anda sudah tersimpan.",
              children: "Anda bisa tetap mengedit atau kembali ke daftar.",
              confirmText: "Mengerti",
            }}
          />
          <DialogDemo
            trigger="Warning"
            triggerColor="orange"
            triggerVariant="outline"
            dialog={{
              variant: "warning",
              title: "Perubahan belum disimpan",
              description: "Ada perubahan yang belum disimpan.",
              children: "Keluar sekarang akan membuang perubahan tersebut.",
              confirmText: "Keluar",
            }}
          />
          <DialogDemo
            trigger="Danger"
            triggerColor="red"
            triggerVariant="outline"
            dialog={{
              variant: "danger",
              title: "Hapus item",
              description: "Tindakan ini tidak bisa dibatalkan.",
              children: "Yakin ingin menghapus item ini?",
              confirmText: "Hapus",
            }}
          />
        </Stack>
      </DocExample>

      <DocExample
        title="3. Mode"
        description={
          <>
            <code>mode</code> menentukan tombol yang tampil: <code>confirm</code> (default, dua tombol),{" "}
            <code>alert</code> (satu tombol OK), dan <code>form</code> (tombol submit terhubung ke form lewat{" "}
            <code>formId</code>).
          </>
        }
        code={`<AppDialog mode="confirm" ... />   // Batal dan Konfirmasi
<AppDialog mode="alert" ... />     // hanya OK
<AppDialog mode="form" formId="rename-form" ... />`}
      >
        <Stack direction="row" flexWrap="wrap" gap={3}>
          <DialogDemo
            trigger="Confirm"
            triggerColor="red"
            dialog={{
              variant: "danger",
              mode: "confirm",
              title: "Konfirmasi aksi",
              description: "Dua tombol: Batal dan Konfirmasi.",
              children: "Lanjutkan proses ini?",
              confirmText: "Lanjutkan",
            }}
          />
          <DialogDemo
            trigger="Alert"
            triggerColor="gray"
            triggerVariant="outline"
            dialog={{
              variant: "info",
              mode: "alert",
              title: "Perhatian",
              description: "Hanya tombol OK.",
              children: "Sesi Anda akan berakhir dalam 5 menit.",
            }}
          />
          <DialogDemo
            trigger="Form"
            triggerColor="teal"
            dialog={{
              mode: "form",
              formId: "docs-rename-form",
              title: "Ganti nama folder",
              description: "Tombol submit terhubung ke form di dalam dialog.",
              confirmText: "Simpan",
              children: (
                <form id="docs-rename-form" onSubmit={(event) => event.preventDefault()}>
                  <Field.Root>
                    <Field.Label>Nama folder</Field.Label>
                    <BaseTextInput name="folderName" placeholder="contoh: Faktur" />
                  </Field.Root>
                </form>
              ),
            }}
          />
        </Stack>
      </DocExample>

      <DocExample
        title="4. Ukuran dan posisi"
        description={
          <>
            <code>size</code> bisa <code>sm</code>, <code>md</code> (default), atau <code>xl</code>.{" "}
            <code>placement</code> bisa <code>top</code>, <code>center</code> (default), atau <code>bottom</code>.
          </>
        }
        code={`<AppDialog size="sm" ... />
<AppDialog size="xl" ... />
<AppDialog placement="top" ... />`}
      >
        <Stack gap={3}>
          <Stack direction="row" flexWrap="wrap" gap={3}>
            <DialogDemo trigger="Ukuran sm" triggerVariant="outline" dialog={{ size: "sm", title: "Dialog kecil", children: 'size="sm"' }} />
            <DialogDemo trigger="Ukuran md" triggerVariant="outline" dialog={{ size: "md", title: "Dialog sedang", children: 'size="md" (default)' }} />
            <DialogDemo trigger="Ukuran xl" triggerVariant="outline" dialog={{ size: "xl", title: "Dialog besar", children: 'size="xl"' }} />
          </Stack>
          <Stack direction="row" flexWrap="wrap" gap={3}>
            <DialogDemo trigger="Atas" triggerVariant="outline" dialog={{ placement: "top", title: "Posisi atas", children: 'placement="top"' }} />
            <DialogDemo trigger="Tengah" triggerVariant="outline" dialog={{ placement: "center", title: "Posisi tengah", children: 'placement="center" (default)' }} />
            <DialogDemo trigger="Bawah" triggerVariant="outline" dialog={{ placement: "bottom", title: "Posisi bawah", children: 'placement="bottom"' }} />
          </Stack>
        </Stack>
      </DocExample>

      <DocExample
        title="5. Perilaku"
        description={
          <>
            Tombol konfirmasi bisa menampilkan loading lewat <code>isLoading</code>. Dialog juga bisa dikunci agar tidak
            tertutup oleh klik di luar atau tombol X.
          </>
        }
        code={`// Loading saat konfirmasi
<AppDialog isLoading={saving} ... />

// Dialog terkunci
<AppDialog showCloseButton={false} closeOnInteractOutside={false} ... />`}
      >
        <Stack direction="row" flexWrap="wrap" gap={3}>
          <DialogDemo
            trigger="Konfirmasi dengan loading"
            triggerColor="red"
            simulateLoading
            dialog={{
              variant: "danger",
              title: "Hapus item",
              description: "Tombol konfirmasi menampilkan loading selama 1,5 detik.",
              children: "Dialog tertutup setelah proses selesai.",
              confirmText: "Hapus",
            }}
          />
          <DialogDemo
            trigger="Dialog terkunci"
            triggerVariant="outline"
            dialog={{
              title: "Dialog terkunci",
              description: "Tanpa tombol X dan tidak tertutup saat klik di luar.",
              showCloseButton: false,
              closeOnInteractOutside: false,
              children: "Gunakan tombol di footer untuk menutup.",
            }}
          />
        </Stack>
      </DocExample>

      <DocExample
        title="6. Props"
        description="Ringkasan props AppDialog."
        code={`interface AppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant?: "default" | "info" | "success" | "warning" | "danger";
  mode?: "confirm" | "alert" | "form";      // default "confirm"
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isLoading?: boolean;
  formId?: string;                          // wajib untuk mode form
  size?: "sm" | "md" | "xl";
  placement?: "top" | "center" | "bottom";
  showCloseButton?: boolean;
  closeOnInteractOutside?: boolean;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Pada mode <code>form</code>, <code>onConfirm</code> tidak dipakai. Submit ditangani oleh form.</li>
          <li>Pada mode <code>alert</code>, tombol tunggal bertuliskan "OK" secara default.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherDialog;
