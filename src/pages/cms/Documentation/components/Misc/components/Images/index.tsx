import { Stack } from "@chakra-ui/react";

import BaseImage from "@/components/shared/atoms/BaseImage";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const SAMPLE = "https://i.pravatar.cc/300?img=4";
const WIDE = "https://wallpapercave.com/uwp/uwp4261619.png";

const DocMiscImages = () => {
  return (
    <Stack gap={6}>
      <DocExample
        title="1. Dasar"
        description={
          <>
            <code>BaseImage</code> menampilkan gambar dengan <code>src</code> dan <code>alt</code>. Ukuran diatur
            dengan prop Chakra seperti <code>boxSize</code> atau <code>w</code> dan <code>h</code>.
          </>
        }
        code={`import BaseImage from "@/components/shared/atoms/BaseImage";

<BaseImage src="/foto.jpg" alt="Foto profil" boxSize="150px" />`}
      >
        <BaseImage src={SAMPLE} alt="Foto profil" boxSize="150px" />
      </DocExample>

      <DocExample
        title="2. Bentuk membulat"
        description={
          <>
            <code>isRounded</code> membuat gambar berbentuk lingkaran.
          </>
        }
        code={`<BaseImage src="/foto.jpg" alt="Foto" isRounded boxSize="120px" />`}
      >
        <BaseImage src={SAMPLE} alt="Foto membulat" isRounded boxSize="120px" />
      </DocExample>

      <DocExample
        title="3. Rasio aspek"
        description={
          <>
            <code>aspectRatio</code> menjaga proporsi gambar, misalnya <code>4 / 3</code>.
          </>
        }
        code={`<BaseImage src="/banner.png" alt="Banner" aspectRatio={4 / 3} w="300px" />`}
      >
        <BaseImage src={WIDE} alt="Banner" aspectRatio={4 / 3} w="300px" />
      </DocExample>

      <DocExample
        title="4. Lazy load dan zoom"
        description={
          <>
            <code>lazy</code> memuat gambar saat mendekati area layar. <code>zoomable</code> membuka gambar ukuran
            penuh saat diklik.
          </>
        }
        code={`<BaseImage src="/banner.png" alt="Banner" lazy zoomable w="300px" h="200px" />
<BaseImage src="/banner.png" alt="Banner" zoomable w="300px" h="200px" />`}
      >
        <Stack gap={4}>
          <BaseImage src={WIDE} alt="Banner lazy" lazy zoomable w="300px" h="200px" />
          <BaseImage src={WIDE} alt="Banner zoom" zoomable w="300px" h="200px" />
        </Stack>
      </DocExample>

      <DocExample
        title="5. Cadangan saat gagal"
        description={
          <>
            Jika gambar gagal dimuat, <code>fallbackSrc</code> dipakai sebagai gantinya. <code>retryCount</code>{" "}
            mengatur berapa kali percobaan ulang sebelum memakai cadangan.
          </>
        }
        code={`<BaseImage
  src="https://contoh.invalid/rusak.jpg"
  fallbackSrc="/placeholder.png"
  alt="Gambar cadangan"
  retryCount={1}
  boxSize="150px"
/>`}
      >
        <BaseImage
          src="https://contoh.invalid/rusak.jpg"
          fallbackSrc={SAMPLE}
          alt="Gambar cadangan"
          retryCount={1}
          boxSize="150px"
        />
      </DocExample>
    </Stack>
  );
};

export default DocMiscImages;
