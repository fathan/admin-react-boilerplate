import { useState } from "react";
import { Button, Stack, Text } from "@chakra-ui/react";

import BaseCard from "@/components/shared/atoms/BaseCard";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";

const AVATAR = "https://i.pravatar.cc/150?img=3";

const DocPanelCard = () => {
  const [clicks, setClicks] = useState(0);
  const [closed, setClosed] = useState(false);

  return (
    <Stack gap={6}>
      <DocExample
        title="1. Variant"
        description={
          <>
            Tiga gaya kartu: <code>elevated</code> (berbayang), <code>outlined</code> (berbingkai), dan{" "}
            <code>flat</code> (tanpa bayangan atau bingkai).
          </>
        }
        code={`import BaseCard from "@/components/shared/atoms/BaseCard";

<BaseCard variant="elevated">
  <BaseCard.Body>Isi kartu</BaseCard.Body>
</BaseCard>
<BaseCard variant="outlined">...</BaseCard>
<BaseCard variant="flat">...</BaseCard>`}
      >
        <Stack gap={4}>
          {(["elevated", "outlined", "flat"] as const).map((variant) => (
            <BaseCard key={variant} variant={variant}>
              <BaseCard.Body>Kartu dengan variant <code>{variant}</code>.</BaseCard.Body>
            </BaseCard>
          ))}
        </Stack>
      </DocExample>

      <DocExample
        title="2. Header, body, dan footer"
        description={
          <>
            Susun kartu dari tiga bagian: <code>BaseCard.Header</code>, <code>BaseCard.Body</code>, dan{" "}
            <code>BaseCard.Footer</code>. Header bisa berisi gambar dan badge.
          </>
        }
        code={`<BaseCard variant="outlined">
  <BaseCard.Header image={<img src={avatar} className="h-10 w-10 rounded-full" />} badge={<Badge>NEW</Badge>}>
    <h3>Judul kartu</h3>
  </BaseCard.Header>
  <BaseCard.Body>Isi kartu</BaseCard.Body>
  <BaseCard.Footer justify="between">
    <Button>Batal</Button>
    <Button colorPalette="primary">Simpan</Button>
  </BaseCard.Footer>
</BaseCard>`}
      >
        <BaseCard variant="outlined">
          <BaseCard.Header
            image={<img src={AVATAR} alt="" className="h-10 w-10 rounded-full" />}
            badge={<span className="rounded-full bg-primary-500 px-2 py-1 text-xs text-white">NEW</span>}
          >
            <h3 className="text-lg font-semibold">Judul kartu</h3>
          </BaseCard.Header>
          <BaseCard.Body>Isi kartu dengan header, body, dan footer.</BaseCard.Body>
          <BaseCard.Footer justify="between">
            <Button variant="outline">Batal</Button>
            <Button colorPalette="primary">Simpan</Button>
          </BaseCard.Footer>
        </BaseCard>
      </DocExample>

      <DocExample
        title="3. Bisa diklik"
        description={
          <>
            <code>clickable</code> dan <code>onClick</code> membuat seluruh kartu bisa diklik. <code>withHover</code>{" "}
            menambahkan efek saat kursor berada di atasnya. Klik kartu di bawah untuk menambah hitungan.
          </>
        }
        code={`<BaseCard clickable withHover variant="outlined" onClick={() => setClicks((n) => n + 1)}>
  <BaseCard.Body>Klik saya</BaseCard.Body>
</BaseCard>`}
      >
        <Stack gap={2}>
          <BaseCard clickable withHover variant="outlined" onClick={() => setClicks((n) => n + 1)}>
            <BaseCard.Body>Klik saya</BaseCard.Body>
          </BaseCard>
          <Text fontSize="sm" color="fg.muted">Jumlah klik: {clicks}</Text>
        </Stack>
      </DocExample>

      <DocExample
        title="4. Bisa ditutup"
        description={
          <>
            <code>closable</code> dan <code>onClose</code> pada header menampilkan tombol X. Kartu di bawah hilang
            setelah ditutup.
          </>
        }
        code={`<BaseCard.Header closable onClose={() => setVisible(false)}>
  <h3>Pengumuman</h3>
</BaseCard.Header>`}
      >
        {closed ? (
          <Button size="sm" variant="outline" onClick={() => setClosed(false)}>
            Tampilkan kartu lagi
          </Button>
        ) : (
          <BaseCard variant="outlined">
            <BaseCard.Header closable onClose={() => setClosed(true)}>
              <h3 className="text-lg font-semibold">Pengumuman</h3>
            </BaseCard.Header>
            <BaseCard.Body>Tutup kartu ini dengan tombol X.</BaseCard.Body>
          </BaseCard>
        )}
      </DocExample>

      <DocExample
        title="5. Isi panjang dan footer rata tengah"
        description={
          <>
            <code>scrollable</code> dan <code>maxHeight</code> membuat isi body bisa digulir. <code>justify</code> di
            footer mengatur posisi tombol: <code>start</code>, <code>center</code>, <code>end</code>, atau{" "}
            <code>between</code>.
          </>
        }
        code={`<BaseCard.Body scrollable maxHeight="120px">
  <p>Konten panjang...</p>
</BaseCard.Body>

<BaseCard.Footer justify="center">
  <Button>Aksi</Button>
</BaseCard.Footer>`}
      >
        <BaseCard variant="elevated">
          <BaseCard.Body scrollable maxHeight="120px">
            {Array.from({ length: 8 }, (_, i) => (
              <p key={i} className="text-gray-600 dark:text-gray-400">Baris konten ke-{i + 1}.</p>
            ))}
          </BaseCard.Body>
          <BaseCard.Footer justify="center">
            <Button size="sm">Aksi</Button>
          </BaseCard.Footer>
        </BaseCard>
      </DocExample>

      <DocExample
        title="6. Props"
        description="Ringkasan props BaseCard dan subkomponennya."
        code={`interface BaseCardProps {
  variant?: "elevated" | "outlined" | "flat";
  withHover?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  closable?: boolean;
  onClose?: () => void;
  className?: string;
}

// BaseCard.Header: image?, badge?, closable?, onClose?
// BaseCard.Body: scrollable?, maxHeight?
// BaseCard.Footer: justify?: "start" | "center" | "end" | "between"`}
      >
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
          <li><code>BaseCard.Header</code> juga menerima <code>closable</code> dan <code>onClose</code> sendiri.</li>
          <li>Gunakan <code>className</code> untuk menambahkan kelas Tailwind, misalnya lebar atau margin.</li>
        </ul>
      </DocExample>
    </Stack>
  );
};

export default DocPanelCard;
