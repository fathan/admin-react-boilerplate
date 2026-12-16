import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";
import { useForm, useWatch } from "react-hook-form";

import { BaseFileUpload } from "@/components/shared/atoms/BaseFileUpload";
import UIPdfPreview from "@/components/shared/molecules/UIPdfPreview";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { createSamplePdf } from "./createSamplePdf";

const DocOtherPdfPreview = () => {
  const [samplePdf] = useState(() => createSamplePdf());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFailed, setIsFailed] = useState(true);

  const { control } = useForm<{ document?: File }>();
  const selectedFile = useWatch({ control, name: "document" });

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>UIPdfPreview</code> memakai viewer PDF bawaan browser, jadi zoom, pencarian, cetak, dan unduh sudah
            tersedia. Isi <code>src</code> dengan URL, <code>File</code>, atau <code>Blob</code>.
          </>
        }
        code={`import UIPdfPreview from "@/components/shared/molecules/UIPdfPreview";

<UIPdfPreview src="https://example.com/laporan.pdf" />`}
      >
        <UIPdfPreview src={samplePdf} height={520} />
      </DocExample>

      <DocExample
        title="2. File yang baru dipilih"
        description={
          <>
            Tampilkan PDF sebelum diunggah. Nilai dari <code>BaseFileUpload</code> bisa langsung dipakai sebagai{" "}
            <code>src</code>.
          </>
        }
        code={`const { control } = useForm<{ document?: File }>();
const file = useWatch({ control, name: "document" });

<BaseFileUpload name="document" control={control} accept=".pdf" />
<UIPdfPreview src={file} />`}
      >
        <BaseFileUpload name="document" control={control} accept=".pdf" />
        <UIPdfPreview src={selectedFile} height={420} />
      </DocExample>

      <DocExample
        title="3. Di dalam modal"
        description={
          <>
            Cocok untuk melihat dokumen dari tabel tanpa pindah halaman. <code>page</code> menentukan halaman yang pertama
            dibuka.
          </>
        }
        code={`<AppModal open={open} onOpenChange={setOpen} size="xl" title="Laporan">
  <UIPdfPreview src="/files/laporan.pdf" page={2} height="65vh" />
</AppModal>`}
      >
        <Button variant="outline" onClick={() => setIsModalOpen(true)}>
          Lihat PDF
        </Button>
        <AppModal open={isModalOpen} onOpenChange={setIsModalOpen} size="xl" title="Laporan">
          <UIPdfPreview src={samplePdf} page={2} height="65vh" />
        </AppModal>
      </DocExample>

      <DocExample
        title="4. Tanpa toolbar"
        description={
          <>
            <code>showToolbar=&#123;false&#125;</code> menyembunyikan toolbar. Hanya berlaku di Chrome dan Edge, dan bukan
            pengaman: user tetap bisa mengunduh dokumennya.
          </>
        }
        code={`<UIPdfPreview src="/files/laporan.pdf" showToolbar={false} height={360} />`}
      >
        <UIPdfPreview src={samplePdf} showToolbar={false} height={360} />
      </DocExample>

      <DocExample
        title="5. Dokumen yang butuh login"
        description={
          <>
            Viewer browser tidak mengirim token. Ambil dokumennya lewat <code>api</code> sebagai <code>blob</code>, lalu
            teruskan status loading dan error-nya. Contoh ini menampilkan keadaan gagal; klik <b>Coba lagi</b>.
          </>
        }
        code={`const { data, isLoading, error, refetch } = useQuery({
  queryKey: ["invoices", id, "pdf"],
  queryFn: async () => {
    const response = await api.get<Blob>(\`/cms/invoices/\${id}/pdf\`, { responseType: "blob" });
    return response.data;
  },
});

<UIPdfPreview
  src={data}
  isLoading={isLoading}
  error={error}
  onRetry={() => void refetch()}
/>`}
      >
        <UIPdfPreview
          src={samplePdf}
          error={isFailed ? { message: "Koneksi ke server terputus." } : undefined}
          onRetry={() => setIsFailed(false)}
          height={360}
        />
      </DocExample>

      <DocExample
        title="6. Props"
        description="Ringkasan props UIPdfPreview."
        code={`interface UIPdfPreviewProps {
  src?: string | Blob | null;   // URL, File, atau Blob
  title?: string;               // default "Pratinjau PDF", untuk screen reader
  fileName?: string;            // nama file pada tombol unduh pengganti
  page?: number;                // halaman yang pertama dibuka
  showToolbar?: boolean;        // default true, hanya Chrome dan Edge
  height?: number | string;     // default "70vh"
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  className?: string;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Tampilannya mengikuti browser: Firefox dan Safari memakai viewer mereka sendiri.</li>
          <li>
            Judul di toolbar diambil dari metadata <code>Title</code> PDF. Untuk <code>File</code> dan <code>Blob</code>{" "}
            tanpa metadata itu, yang tampil adalah kode acak, begitu juga nama file saat diunduh dari toolbar.
          </li>
          <li>Browser tanpa viewer PDF, misalnya Chrome di Android, menampilkan tombol unduh.</li>
          <li>
            Untuk URL dari server lain, server harus mengizinkan halaman ini menampilkannya (header{" "}
            <code>X-Frame-Options</code> atau <code>frame-ancestors</code>) dan mengirim{" "}
            <code>Content-Disposition: inline</code>.
          </li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherPdfPreview;
