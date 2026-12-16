import { useState } from "react";
import { Button, Stack } from "@chakra-ui/react";

import AppImageGallery from "@/components/shared/organisms/AppImageGallery";
import AppImageViewer, { type ViewerImage } from "@/components/shared/organisms/AppImageViewer";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const COLORS = ["#0066FF", "#ef9f64", "#57b72f", "#7c3aed", "#e64242", "#0f766e"];

/** Gambar contoh dibuat dari SVG, supaya demo tidak bergantung pada situs lain. */
const createSampleImage = (color: string, number: number): ViewerImage => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
    <rect width="1200" height="800" fill="${color}"/>
    <circle cx="930" cy="210" r="110" fill="#fff" opacity=".35"/>
    <path d="M0 800 L380 330 L640 620 L800 460 L1200 800 Z" fill="#000" opacity=".22"/>
    <text x="70" y="130" font-family="sans-serif" font-size="64" font-weight="700" fill="#fff">Foto ${number}</text>
  </svg>`;

  return {
    src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    alt: `Foto ${number}`,
    caption: `Keterangan untuk foto ${number}`,
  };
};

const IMAGES = COLORS.map((color, index) => createSampleImage(color, index + 1));

const DocOtherImageGallery = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Galeri"
        description={
          <>
            <code>AppImageGallery</code> menampilkan thumbnail yang terbuka layar penuh saat diklik. Pindah gambar dengan
            tombol, panah keyboard, atau geser di HP. Klik gambar untuk memperbesar.
          </>
        }
        code={`import AppImageGallery from "@/components/shared/organisms/AppImageGallery";

<AppImageGallery
  images={[
    { src: "/foto-1.jpg", alt: "Lobi kantor", caption: "Lobi lantai 1" },
    { src: "/foto-2.jpg", alt: "Ruang rapat" },
  ]}
/>`}
      >
        <AppImageGallery images={IMAGES} />
      </DocExample>

      <DocExample
        title="2. Batasi jumlah thumbnail"
        description={
          <>
            <code>maxVisible</code> menyembunyikan sisanya di balik thumbnail terakhir. Semua gambar tetap bisa dibuka.
          </>
        }
        code={`<AppImageGallery images={images} maxVisible={4} />`}
      >
        <AppImageGallery images={IMAGES} maxVisible={4} />
      </DocExample>

      <DocExample
        title="3. Dari tombol sendiri"
        description={
          <>
            Pakai <code>AppImageViewer</code> langsung jika pemicunya bukan thumbnail, misalnya tombol di tabel.
          </>
        }
        code={`const [open, setOpen] = useState(false);
const [index, setIndex] = useState(0);

<Button onClick={() => setOpen(true)}>Lihat foto</Button>
<AppImageViewer
  images={images}
  index={index}
  onIndexChange={setIndex}
  open={open}
  onOpenChange={setOpen}
/>`}
      >
        <Button variant="outline" onClick={() => setIsOpen(true)}>
          Lihat foto
        </Button>
        <AppImageViewer
          images={IMAGES}
          index={index}
          onIndexChange={setIndex}
          open={isOpen}
          onOpenChange={setIsOpen}
        />
      </DocExample>

      <DocExample
        title="4. Props"
        description="Ringkasan props AppImageGallery dan AppImageViewer."
        code={`interface ViewerImage {
  src: string;
  alt: string;             // wajib, dibaca screen reader
  caption?: ReactNode;
}

interface AppImageGalleryProps {
  images: ViewerImage[];
  maxVisible?: number;
  className?: string;      // mis. "lg:grid-cols-6" untuk mengubah jumlah kolom
}

interface AppImageViewerProps {
  images: ViewerImage[];
  index: number;
  onIndexChange: (index: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li>Gambar sebelum dan sesudahnya dimuat lebih dulu, supaya perpindahannya cepat.</li>
          <li>Gambar yang gagal dimuat menampilkan pesan, bukan layar kosong.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocOtherImageGallery;
