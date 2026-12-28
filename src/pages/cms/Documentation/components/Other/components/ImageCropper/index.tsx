import { useEffect, useState, type ChangeEvent } from "react";
import { Stack } from "@chakra-ui/react";

import BaseButton from "@/components/shared/atoms/BaseButton";
import UIImageCropper from "@/components/shared/molecules/UIImageCropper";
import { AppModal } from "@/components/shared/organisms/AppModal";
import { DocExample } from "@/pages/cms/Documentation/components/Shared/DocExample";
import { DocPropsTable, type DocPropsRow } from "@/pages/cms/Documentation/components/Shared/DocPropsTable";

const PROPS: DocPropsRow[] = [
  { name: "src", type: "string | Blob", note: "File yang baru dipilih atau URL. Server gambar harus mengizinkan CORS." },
  { name: "onCrop", type: "(image: Blob) => void | Promise", note: "Menerima hasil potong. Jika async, tombol menampilkan loading sampai selesai." },
  { name: "onCancel", type: "() => void", note: "Jika diisi, tombol batal tampil." },
  { name: "aspectRatio", type: "number", defaultValue: "bebas", note: "Lebar dibagi tinggi, mis. 16 / 9." },
  { name: "shape", type: '"rectangle" | "circle"', defaultValue: '"rectangle"', note: "circle hanya mengubah panduan. Hasilnya tetap gambar persegi." },
  { name: "maxZoom", type: "number", defaultValue: "4", note: "Pembesaran maksimum." },
  { name: "outputType", type: '"image/jpeg" | "image/png" | "image/webp"', defaultValue: '"image/jpeg"', note: "Pakai PNG atau WebP untuk gambar transparan." },
  { name: "quality", type: "number", defaultValue: "0.9", note: "Kualitas JPEG/WebP, 0 sampai 1." },
  { name: "maxOutputSize", type: "{ width, height }", note: "Hasil diperkecil jika melebihi ukuran ini." },
];

/** Gambar contoh, supaya halaman ini tidak bergantung pada server lain. */
const SAMPLE_IMAGE = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
<rect width="1200" height="800" fill="#9cc9e3"/>
<circle cx="880" cy="210" r="90" fill="#ffe2a0"/>
<path d="M0 560 330 230l210 220 170-160 490 330v180H0z" fill="#4f7d8c"/>
<path d="M0 660 260 470l300 190 280-130 360 170v100H0z" fill="#25505a"/>
</svg>`)}`;

const usePreviewUrl = (image: Blob | null) => {
  const [url, setUrl] = useState("");

  useEffect(() => {
    if (!image) return undefined;
    const objectUrl = URL.createObjectURL(image);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  return url;
};

const BasicDemo = () => {
  const [result, setResult] = useState<Blob | null>(null);
  const resultUrl = usePreviewUrl(result);

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <UIImageCropper src={SAMPLE_IMAGE} aspectRatio={16 / 9} onCrop={setResult} />
      {resultUrl && (
        <figure className="flex flex-col gap-2">
          <img src={resultUrl} alt="Hasil potong" className="w-64 rounded-lg" />
          <figcaption className="text-sm text-gray-500 dark:text-gray-400">
            Hasil: {Math.round((result?.size ?? 0) / 1024)} KB
          </figcaption>
        </figure>
      )}
    </div>
  );
};

const AvatarDemo = () => {
  const [source, setSource] = useState<File | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [avatar, setAvatar] = useState<Blob | null>(null);
  const avatarUrl = usePreviewUrl(avatar);

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Supaya file yang sama bisa dipilih lagi
    event.target.value = "";
    if (!file) return;
    setSource(file);
    setIsOpen(true);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="h-20 w-20 overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
        {avatarUrl && <img src={avatarUrl} alt="Foto profil" className="h-full w-full object-cover" />}
      </div>
      <BaseButton asChild variant="outline">
        <label className="cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-primary-500">
          Pilih foto
          <input type="file" accept="image/*" className="sr-only" onChange={handleSelect} />
        </label>
      </BaseButton>

      <AppModal open={isOpen} onOpenChange={setIsOpen} title="Atur foto profil" closeOnInteractOutside={false}>
        {source && (
          <UIImageCropper
            src={source}
            shape="circle"
            maxOutputSize={{ width: 400, height: 400 }}
            cropText="Pakai foto"
            onCancel={() => setIsOpen(false)}
            onCrop={(image) => {
              setAvatar(image);
              setIsOpen(false);
            }}
          />
        )}
      </AppModal>
    </div>
  );
};

const DocOtherImageCropper = () => (
  <Stack gap={6}>
    <DocExample
      title="1. Dasar"
      description={
        <>
          <code>UIImageCropper</code> memotong gambar di browser dan mengembalikannya sebagai <code>Blob</code>. Geser
          area, tarik sudutnya, lalu atur pembesaran dan rotasi.
        </>
      }
      code={`import UIImageCropper from "@/components/shared/molecules/UIImageCropper";

<UIImageCropper src={imageUrl} aspectRatio={16 / 9} onCrop={(image) => setResult(image)} />`}
    >
      <BasicDemo />
    </DocExample>

    <DocExample
      title="2. Ganti foto profil"
      description={
        <>
          Alur yang paling umum: pilih file, potong di dalam <code>AppModal</code>, lalu unggah. Dengan{" "}
          <code>onCrop</code> async, tombol menampilkan loading selama unggahan berjalan.
        </>
      }
      code={`<AppModal open={isOpen} onOpenChange={setIsOpen} title="Atur foto profil">
  <UIImageCropper
    src={file}
    shape="circle"
    maxOutputSize={{ width: 400, height: 400 }}
    cropText="Pakai foto"
    onCancel={() => setIsOpen(false)}
    onCrop={async (image) => {
      const body = new FormData();
      body.append("avatar", image, "avatar.jpg");
      await api.post("/profile/avatar", body);
      setIsOpen(false);
    }}
  />
</AppModal>`}
    >
      <AvatarDemo />
    </DocExample>

    <DocExample
      title="3. Props"
      description="Area potong juga bisa diatur dengan keyboard: tombol panah untuk menggeser, Alt dan tombol panah untuk mengubah ukuran."
      code={`<UIImageCropper src={file} outputType="image/webp" quality={0.8} onCrop={upload} />`}
    >
      <DocPropsTable caption="UIImageCropper" rows={PROPS} />
    </DocExample>
  </Stack>
);

export default DocOtherImageCropper;
